import { z } from "zod";

/**
 * Shapes for the trip form and the itinerary the model returns.
 * No secrets here, so both the server and the browser can import it.
 */

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** What the trip form sends to /api/itinerary. */
export const TripRequest = z.object({
  region: z
    .string({ error: "Enter a region or some cities" })
    .trim()
    .min(2, "Enter a region or some cities")
    .max(100, "Keep it under 100 characters"),
  month: z.enum(MONTHS, { error: "Pick a month" }),
  days: z
    .number({ error: "Enter the number of days" })
    .int("Use a whole number of days")
    .min(1, "At least 1 day")
    .max(21, "At most 21 days"),
  travelers: z
    .string({ error: "Say who is travelling" })
    .trim()
    .min(1, "Say who is travelling")
    .max(100, "Keep it under 100 characters"),
  budgetINR: z
    .number({ error: "Enter a budget in rupees" })
    .int("Use a whole number of rupees")
    .positive("Budget must be more than ₹0"),
  interests: z
    .string({ error: "Add at least one interest" })
    .trim()
    .min(1, "Add at least one interest")
    .max(200, "Keep it under 200 characters"),
});
export type TripRequest = z.infer<typeof TripRequest>;

/** One leg of travel between two places. */
const Travel = z.object({
  mode: z.string().describe("How to travel, e.g. train, car, flight, bus"),
  from: z.string().describe("Starting city"),
  to: z.string().describe("Destination city"),
  hours: z.number().describe("Typical door-to-door travel time in hours"),
});

/** One day of the trip. */
const Day = z.object({
  day: z.number().int().describe("Day number, starting at 1"),
  city: z.string().describe("Where the traveler sleeps that night"),
  theme: z.string().describe("A short theme for the day, e.g. 'Forts of Jaipur'"),
  morning: z.string().describe("Morning plan, one or two sentences"),
  afternoon: z.string().describe("Afternoon plan, one or two sentences"),
  evening: z.string().describe("Evening plan, one or two sentences"),
  travel: Travel.nullable().describe(
    "The main journey that day, or null if the traveler stays in the same city",
  ),
  estCostINR: z
    .number()
    .int()
    .describe("Rough estimated cost for the whole group that day, in INR"),
});

/** The full itinerary the model returns. */
export const Itinerary = z.object({
  tripTitle: z.string().describe("A short, friendly title for the trip"),
  summary: z
    .string()
    .describe("Two or three sentences; include any assumptions you made"),
  days: z.array(Day).describe("One entry per day, in order"),
  tips: z
    .array(z.string())
    .describe("Three to six practical tips: season, health, bookings, etiquette"),
});
export type Itinerary = z.infer<typeof Itinerary>;
