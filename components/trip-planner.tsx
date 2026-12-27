"use client";

import { useState } from "react";
import { z } from "zod";
import { Itinerary, TripRequest } from "@/lib/itinerary";
import { ItineraryView } from "@/components/itinerary-view";
import { TripChat } from "@/components/trip-chat";
import { TripForm, type FieldErrors } from "@/components/trip-form";

type PlannerState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; itinerary: Itinerary; planId: number }
  | { status: "error"; message: string };

/**
 * Trip form + result. The browser only talks to our own /api/itinerary
 * route; the API key stays on the server.
 */
export function TripPlanner() {
  const [state, setState] = useState<PlannerState>({ status: "idle" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function plan(form: FormData) {
    // Check the form in the browser first, with the same schema the server uses.
    const parsed = TripRequest.safeParse({
      region: form.get("region"),
      month: form.get("month"),
      days: toNumber(form.get("days")),
      travelers: form.get("travelers"),
      budgetINR: toNumber(form.get("budgetINR")),
      interests: form.get("interests"),
    });
    if (!parsed.success) {
      setFieldErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    setFieldErrors({});
    setState({ status: "loading" });

    try {
      const res = await fetch("/api/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      const itinerary = Itinerary.safeParse(data.itinerary);
      if (!res.ok || !itinerary.success) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setState({
          status: "error",
          message: data.error ?? "The plan came back incomplete. Try again.",
        });
        return;
      }
      setState({ status: "done", itinerary: itinerary.data, planId: Date.now() });
    } catch {
      setState({
        status: "error",
        message: "Couldn't reach the server. Is it running?",
      });
    }
  }

  return (
    <div className="mt-10 w-full">
      <TripForm
        onSubmit={plan}
        busy={state.status === "loading"}
        fieldErrors={fieldErrors}
      />

      <div aria-live="polite" className="mt-6">
        {state.status === "error" && (
          <p className="rounded-xl border border-rose-300/30 bg-rose-950/50 p-4 text-left text-sm text-rose-100 backdrop-blur-sm">
            {state.message}
          </p>
        )}
        {state.status === "done" && <ItineraryView itinerary={state.itinerary} />}
      </div>

      {/* A new itinerary gets a new key, so the chat starts fresh. */}
      {state.status === "done" && (
        <TripChat key={state.planId} itinerary={state.itinerary} />
      )}
    </div>
  );
}

/** Empty inputs become undefined so Zod reports "required", not NaN. */
function toNumber(value: FormDataEntryValue | null) {
  if (value === null || value === "") return undefined;
  return Number(value);
}
