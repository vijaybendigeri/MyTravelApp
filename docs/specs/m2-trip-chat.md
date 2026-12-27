# Spec: Follow-up chat about my trip

**Milestone:** M2 · **Status:** Approved

## 1. Why
As a traveller who has just got an itinerary, I want to ask follow-up questions about it, so that I can understand and adjust the plan without starting over.

## 2. Done when
<!-- Each line is something you can try in the browser. -->
- [ ] When an itinerary is showing, I see a chat box below it. Before that, there's no chat.
- [ ] When I ask "Which day is the most tiring?", the answer streams in word by word and refers to the days in my itinerary.
- [ ] When I generate a new itinerary, the chat starts fresh.
- [ ] When the key is missing or Gemini fails, I see a friendly message in the chat, not a crash.

## 3. Not now
- Saving chat history between visits
- The chat changing or regenerating the itinerary (it only answers)
- Tool calls or multiple agents

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **New dependency:** `@ai-sdk/react`, which provides `useChat`. It's the only new package.
- **Files:**
  - `app/api/chat/route.ts` (new): POST handler that streams the reply.
  - `components/trip-chat.tsx` (new, client): `useChat`, the message bubbles, an input, 2–3 starter questions and an error box.
  - `components/trip-planner.tsx`: show `<TripChat key={planId} itinerary={…} />` under the itinerary. Keying on a new plan id resets the chat when a new trip arrives.
  - `app/page.tsx`: M2 changelog entry.
- **Data shapes:** request body `{ messages: UIMessage[] (max 40), itinerary: Itinerary }`, validated with Zod. It reuses `Itinerary` from `lib/itinerary.ts`.
- **Model call:** `streamText({ model: google(GEMINI_MODEL), system, messages: await convertToModelMessages(messages), maxOutputTokens: 800 })`, returned with `toUIMessageStreamResponse({ onError: describeGeminiError })`. `system` = `TRAVEL_PLANNER_SYSTEM_PROMPT` + the current itinerary as JSON + "Answer follow-up questions about this trip. Keep answers short." The browser sends the itinerary with each message (`sendMessage({ text }, { body: { itinerary } })`). There's no database, and the key stays on the server.

## 5. Tasks
<!-- Run `npm run lint` and `npm run build` after each. -->
- [x] 1. Install `@ai-sdk/react`
- [x] 2. `/api/chat` route: key check, body validation, streaming, friendly errors
- [x] 3. `TripChat` component: messages, input, streaming state, error
- [x] 4. Show it under the itinerary and reset it on a new trip; changelog; critic checklist

## 6. Check
- [ ] Every line in "Done when" is true
- [ ] `docs/critic-checklist.md` passes
- [x] `npm run lint` and `npm run build` pass
