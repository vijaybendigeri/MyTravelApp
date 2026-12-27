# Spec: Trip form and day-by-day itinerary

**Milestone:** M1 · **Status:** Approved

## 1. Why
As a traveller planning a trip in India, I want to enter where, when and how I'm travelling and get a day-by-day plan, so that I can see a realistic trip at a glance.

## 2. Done when
<!-- Each line is something you can try in the browser. -->
- [ ] When I open the home page, I see a trip form with: Region or cities, Month, Days, Travelers, Budget (INR), Interests.
- [ ] When I submit "Rajasthan, December, 7 days, 2 adults + 1 senior, ₹1,50,000, forts and food", I see a trip title, a summary, 7 day cards (city, theme, morning / afternoon / evening, travel line, estimated cost) and a list of tips.
- [ ] Costs are shown as estimates (for example "≈ ₹12,000 (estimate)"), never as exact prices.
- [ ] When I leave a field empty or out of range, I see which field needs fixing.
- [ ] When the key is missing or Gemini fails, I see a friendly message, not a crash.

## 3. Not now
- Follow-up chat about the trip (that's M2)
- Saving or sharing trips
- Booking, live prices, maps
- Reading `data/*.json` (the files don't exist yet; see Known gaps)

---
<!-- Everything below is drafted by the AI and approved by you before any code. -->

## 4. Plan
- **Files:**
  - `lib/prompts.ts` (new): `TRAVEL_PLANNER_SYSTEM_PROMPT`, the system prompt word for word.
  - `lib/itinerary.ts` (new): the Zod schemas `TripRequest` and `Itinerary`, shared by the server and the client.
  - `app/api/itinerary/route.ts` (new): POST handler. It validates the form, calls Gemini with structured output and returns the `Itinerary`.
  - `components/trip-planner.tsx` (new, client): form state, loading, result and error.
  - `components/trip-form.tsx` (new): the 6 fields.
  - `components/itinerary-view.tsx` (new): title, summary, a card per day, then the tips.
  - `app/page.tsx`: show `<TripPlanner />` in place of the "Coming soon" pill, and add an M1 changelog entry.
- **Data shapes:**
  - `TripRequest = { region: string(2–100), month: "January"…"December", days: int(1–21), travelers: string, budgetINR: positive int, interests: string }`
  - `Itinerary = { tripTitle, summary, days[]: { day, city, theme, morning, afternoon, evening, travel: { mode, from, to, hours } | null, estCostINR }, tips[] }`. `travel` is `null` on days with no city change. Every field has a `.describe()` hint for the model.
- **Model call:** `generateText` with `output: Output.object({ schema: Itinerary })` (AI SDK 7's replacement for `generateObject`). It uses `GEMINI_MODEL` from `lib/model.ts` and the system prompt from `lib/prompts.ts`. The user prompt lists the form values, then says: all details are given, so don't ask questions; return exactly `days` days; costs are rough estimates in INR; state any assumption (starting city, mobility) in `summary`. Errors go through `describeGeminiError`, and a missing key returns `MISSING_KEY_MESSAGE` (both in `lib/gemini-errors.ts`).

## 5. Tasks
<!-- Run `npm run lint` and `npm run build` after each. -->
- [x] 1. `lib/prompts.ts` and `lib/itinerary.ts` (schemas)
- [x] 2. `/api/itinerary` route: key check, input validation, structured call, friendly errors
- [x] 3. Trip form and planner state: posts to the route, shows loading and errors
- [x] 4. Day cards and tips
- [x] 5. Put it on the home page, add the changelog entry, run the critic checklist

## 6. Check
- [ ] Every line in "Done when" is true
- [ ] `docs/critic-checklist.md` passes (known gaps written down below)
- [x] `npm run lint` and `npm run build` pass

**Known gaps**
- `data/india-travel-times.json` and `data/india-seasons.json` don't exist yet, so travel hours and season advice come from the model for now.
- The form has no starting city or mobility field. The model states its assumptions in the summary.
