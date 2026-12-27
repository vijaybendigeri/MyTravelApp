import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  safeValidateUIMessages,
  streamText,
} from "ai";
import { z } from "zod";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { Itinerary } from "@/lib/itinerary";
import { GEMINI_MODEL } from "@/lib/model";
import { TRAVEL_PLANNER_SYSTEM_PROMPT } from "@/lib/prompts";

/** What the chat box sends: the conversation so far and the current trip. */
const ChatRequest = z.object({
  messages: z.array(z.unknown()).min(1).max(40),
  itinerary: Itinerary,
});

/**
 * POST /api/chat
 *
 * Answers follow-up questions about the itinerary on screen, streaming the
 * reply word by word. The browser sends the itinerary with each message,
 * so nothing is stored on the server.
 */
export async function POST(request: Request) {
  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Send the chat as JSON." }, { status: 400 });
  }

  const parsed = ChatRequest.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "The chat request was incomplete. Plan a trip first, then ask again." },
      { status: 400 },
    );
  }

  // Check each message has the shape useChat sends (role, parts, ...).
  const messages = await safeValidateUIMessages({
    messages: parsed.data.messages,
  });
  if (!messages.success) {
    return Response.json(
      { error: "Some chat messages were malformed. Refresh and try again." },
      { status: 400 },
    );
  }

  const result = streamText({
    model: google(GEMINI_MODEL),
    system: buildSystemPrompt(parsed.data.itinerary),
    messages: await convertToModelMessages(messages.data),
    maxOutputTokens: 800,
  });

  // Errors during the stream reach the browser as a friendly message only.
  return result.toUIMessageStreamResponse({ onError: describeGeminiError });
}

/** The planner prompt plus the trip the traveler is looking at. */
function buildSystemPrompt(itinerary: Itinerary) {
  return `${TRAVEL_PLANNER_SYSTEM_PROMPT}

The traveler's current itinerary (JSON):
${JSON.stringify(itinerary)}

Answer follow-up questions about this trip. Refer to days by number.
Keep answers short and in plain text (no markdown). If you don't know
something, say so.`;
}
