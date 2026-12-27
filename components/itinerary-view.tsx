import type { Itinerary } from "@/lib/itinerary";

const TRAVEL_ICONS: Record<string, string> = {
  train: "🚆",
  flight: "✈️",
  plane: "✈️",
  bus: "🚌",
  car: "🚗",
  taxi: "🚕",
  boat: "⛴️",
  ferry: "⛴️",
};

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** The itinerary: title, summary, one card per day, then tips. */
export function ItineraryView({ itinerary }: { itinerary: Itinerary }) {
  const total = itinerary.days.reduce((sum, d) => sum + d.estCostINR, 0);

  return (
    <article className="text-left">
      <header>
        <h2 className="text-2xl font-semibold tracking-tight">{itinerary.tripTitle}</h2>
        <p className="mt-2 text-white/75">{itinerary.summary}</p>
        <p className="mt-2 text-sm text-amber-200">
          ≈ {inr.format(total)} in total (estimate, not a quote)
        </p>
      </header>

      <ol className="mt-6 space-y-4">
        {itinerary.days.map((day) => (
          <li
            key={day.day}
            className="rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm"
          >
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="rounded-md bg-amber-300/15 px-2 py-0.5 font-mono text-xs font-semibold text-amber-200">
                Day {day.day}
              </span>
              <span className="font-medium">{day.city}</span>
              <span className="text-sm text-white/60">{day.theme}</span>
            </p>

            {day.travel && (
              <p className="mt-3 text-sm text-sky-200">
                {TRAVEL_ICONS[day.travel.mode.toLowerCase()] ?? "🧭"}{" "}
                {day.travel.from} → {day.travel.to} · {day.travel.mode} · ~
                {day.travel.hours} h
              </p>
            )}

            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
              <Slot label="Morning" text={day.morning} />
              <Slot label="Afternoon" text={day.afternoon} />
              <Slot label="Evening" text={day.evening} />
            </dl>

            <p className="mt-3 text-xs text-white/60">
              ≈ {inr.format(day.estCostINR)} (estimate)
            </p>
          </li>
        ))}
      </ol>

      {itinerary.tips.length > 0 && (
        <section className="mt-6 rounded-xl border border-white/15 bg-slate-950/40 p-5 backdrop-blur-sm">
          <h3 className="text-sm font-medium uppercase tracking-widest text-white/60">Tips</h3>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-white/80">
            {itinerary.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

function Slot({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-white/50">{label}</dt>
      <dd className="text-white/85">{text}</dd>
    </div>
  );
}
