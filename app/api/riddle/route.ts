import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import {
  MISSING_KEY_MESSAGE,
  describeGeminiError,
  hasGeminiKey,
} from "@/lib/gemini-errors";
import { GEMINI_MODEL } from "@/lib/model";

// The shape we ask Gemini for. Zod checks the reply, so we never have to
// pick the riddle and answer out of free text.
const riddleSchema = z.object({
  riddle: z.string().describe("The riddle itself, without the answer."),
  answer: z.string().describe("The answer, a word or short phrase."),
});

/**
 * POST /api/riddle
 *
 * Asks Gemini for one short riddle and its answer: a fun way to check the
 * connection from the landing page. POST, so it only runs when someone
 * clicks the button (never on prefetch or at build time).
 */
export async function POST() {
  if (!hasGeminiKey()) {
    return Response.json({ error: MISSING_KEY_MESSAGE }, { status: 503 });
  }

  try {
    const { output } = await generateText({
      model: google(GEMINI_MODEL),
      output: Output.object({ schema: riddleSchema }),
      system:
        "You are a friendly puzzle master. Give one short, clean, family-friendly riddle with a single clear answer. Pick a different subject each time. Keep the riddle to three short lines at most.",
      prompt: "Give me a riddle.",
      maxOutputTokens: 200,
    });
    return Response.json({
      riddle: output.riddle.trim(),
      answer: output.answer.trim(),
      model: GEMINI_MODEL,
    });
  } catch (error) {
    return Response.json(
      { error: describeGeminiError(error) },
      { status: 502 },
    );
  }
}
