import { MONTHS } from "@/lib/itinerary";

export type FieldErrors = Partial<Record<string, string[]>>;

type TripFormProps = {
  onSubmit: (form: FormData) => void;
  busy: boolean;
  fieldErrors: FieldErrors;
};

const inputClass =
  "mt-1 w-full rounded-lg border border-white/20 bg-slate-950/50 px-3 py-2 text-white placeholder:text-white/40 focus:border-amber-300 focus:outline-none";

/** The six trip fields. State lives in TripPlanner. */
export function TripForm({ onSubmit, busy, fieldErrors }: TripFormProps) {
  return (
    <form
      action={onSubmit}
      noValidate
      className="grid gap-4 rounded-xl border border-white/15 bg-slate-950/40 p-5 text-left backdrop-blur-sm sm:grid-cols-2"
    >
      <Field name="region" label="Region or cities" errors={fieldErrors.region}>
        <input id="region" name="region" placeholder="Rajasthan" className={inputClass} />
      </Field>

      <Field name="month" label="Month" errors={fieldErrors.month}>
        <select id="month" name="month" defaultValue="December" className={inputClass}>
          {MONTHS.map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
      </Field>

      <Field name="days" label="Days" errors={fieldErrors.days}>
        <input id="days" name="days" type="number" min={1} max={21} placeholder="7" className={inputClass} />
      </Field>

      <Field name="travelers" label="Travelers" errors={fieldErrors.travelers}>
        <input id="travelers" name="travelers" placeholder="2 adults, 1 senior" className={inputClass} />
      </Field>

      <Field name="budgetINR" label="Budget (INR)" errors={fieldErrors.budgetINR}>
        <input id="budgetINR" name="budgetINR" type="number" min={1} step={1000} placeholder="150000" className={inputClass} />
      </Field>

      <Field name="interests" label="Interests" errors={fieldErrors.interests}>
        <input id="interests" name="interests" placeholder="Forts, food" className={inputClass} />
      </Field>

      <button
        type="submit"
        disabled={busy}
        className="rounded-full bg-amber-300 px-6 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 disabled:cursor-wait disabled:opacity-70 sm:col-span-2"
      >
        {busy ? "Planning your trip…" : "🗺️ Plan my trip"}
      </button>
    </form>
  );
}

function Field({
  name,
  label,
  errors,
  children,
}: {
  name: string;
  label: string;
  errors?: string[];
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-medium text-white/80">
        {label}
      </label>
      {children}
      {errors?.[0] && <p className="mt-1 text-xs text-rose-300">{errors[0]}</p>}
    </div>
  );
}
