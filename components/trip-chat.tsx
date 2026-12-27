"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";
import type { Itinerary } from "@/lib/itinerary";

const STARTER_QUESTIONS = [
  "Which day is the most tiring?",
  "Can we swap a day for a rest day?",
  "What should we pack for this weather?",
];

/**
 * Follow-up chat about the itinerary on screen. Replies stream in from our
 * own /api/chat route; the API key stays on the server.
 */
export function TripChat({ itinerary }: { itinerary: Itinerary }) {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });
  const busy = status === "submitted" || status === "streaming";

  function ask(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    // Send the current itinerary with every message so the model knows the trip.
    sendMessage({ text: question }, { body: { itinerary } });
    setInput("");
  }

  return (
    <section
      aria-labelledby="trip-chat"
      className="mt-8 rounded-xl border border-white/15 bg-slate-950/40 p-5 text-left backdrop-blur-sm"
    >
      <h3 id="trip-chat" className="text-sm font-medium uppercase tracking-widest text-white/60">
        Ask about your trip
      </h3>

      {messages.length === 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {STARTER_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => ask(q)}
              className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/80 transition hover:border-amber-300 hover:text-amber-200"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      <ol aria-live="polite" className="mt-4 space-y-3">
        {messages.map((message) => (
          <li
            key={message.id}
            className={
              message.role === "user"
                ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-amber-300/90 px-4 py-2 text-sm text-slate-950"
                : "mr-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-white/10 px-4 py-2 text-sm text-white/90"
            }
          >
            {message.parts.map((part, i) =>
              part.type === "text" ? <span key={i}>{part.text}</span> : null,
            )}
          </li>
        ))}
        {status === "submitted" && (
          <li className="mr-auto rounded-2xl bg-white/10 px-4 py-2 text-sm text-white/60">
            Thinking…
          </li>
        )}
      </ol>

      {error && (
        <p className="mt-4 rounded-xl border border-rose-300/30 bg-rose-950/50 p-4 text-sm text-rose-100">
          {friendlyError(error)}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="mt-4 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a follow-up question…"
          aria-label="Your question"
          maxLength={500}
          className="flex-1 rounded-full border border-white/20 bg-slate-950/50 px-4 py-2 text-sm text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="rounded-full bg-amber-300 px-5 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "…" : "Send"}
        </button>
      </form>
    </section>
  );
}

/**
 * Our route answers errors with JSON like {"error": "..."}; stream errors
 * arrive as plain text. Show whichever friendly message we got.
 */
function friendlyError(error: Error) {
  try {
    const data = JSON.parse(error.message);
    if (typeof data.error === "string") return data.error;
  } catch {
    // Not JSON: already a plain message.
  }
  return error.message || "Something went wrong. Try again.";
}
