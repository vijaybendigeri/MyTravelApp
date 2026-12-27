import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { Itinerary, TripRequest } from "@/lib/itinerary";
import { GEMINI_MODEL } from "@/lib/model";
import { TRAVEL_PLANNER_SYSTEM_PROMPT } from "@/lib/prompts";

/**
 * POST /api/itinerary
 *
 * Takes the trip form, asks Gemini for a day-by-day plan as structured
 * output, and returns it as an Itinerary (validated by Zod).
 */
export async function POST(request: Request) {
  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send the trip form as JSON." }, { status: 400 });
  }

  const parsed = TripRequest.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        error: "Some fields need fixing.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const { output } = await generateText({
      model: google(GEMINI_MODEL),
      system: TRAVEL_PLANNER_SYSTEM_PROMPT,
      prompt: buildPrompt(parsed.data),
      output: Output.object({ schema: Itinerary }),
    });
    return Response.json({ itinerary: output });
  } catch (error) {
    return Response.json({ error: describeGeminiError(error) }, { status: 502 });
  }
}

/** Turns the form into the user message for the model. */
function buildPrompt(trip: TripRequest) {
  return `Plan this trip:
- Region or cities: ${trip.region}
- Month: ${trip.month}
- Days: ${trip.days}
- Travelers: ${trip.travelers}
- Budget: ₹${trip.budgetINR} INR for the whole group
- Interests: ${trip.interests}

All the details you need are here, so don't ask questions.
Return exactly ${trip.days} days, numbered 1 to ${trip.days}.
Costs are rough estimates in INR for the whole group, not exact prices.
If the starting city or the travelers' mobility is unclear, pick a sensible
assumption and say what you assumed in the summary.`;
}
