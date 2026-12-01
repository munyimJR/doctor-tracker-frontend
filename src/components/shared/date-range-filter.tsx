import { cn } from "@/lib/cn";

type DateRangeFilterProps = {
  legend: string;
  from?: string;
  to?: string;
  onChange: (range: { from?: string; to?: string }) => void;
  className?: string;
  /** "stacked" keeps the label above the dates at every width, for narrow panels. */
  layout?: "inline" | "stacked";
};

const inputClasses =
  "w-full min-w-0 cursor-pointer bg-transparent text-sm text-ink focus:outline-none";

/** "From – to" date range built on the browser's own calendar picker. */
export function DateRangeFilter({
  legend,
  from,
  to,
  onChange,
  className,
  layout = "inline",
}: DateRangeFilterProps) {
  return (
    <fieldset
      className={cn(
        "grid min-w-0 grid-cols-[1fr_auto_1fr] items-center gap-x-2 gap-y-1 rounded-lg border border-line bg-surface px-3 py-2 focus-within:border-primary-500 focus-within:ring-3 focus-within:ring-tint",
        layout === "inline" && "sm:flex sm:h-10 sm:py-0",
        className,
      )}
    >
      <legend className="sr-only">{legend}</legend>
      <span className="col-span-3 text-xs font-semibold whitespace-nowrap text-ink-soft">
        {legend}
      </span>
      <input
        type="date"
        aria-label={`${legend} from`}
        className={inputClasses}
        value={from ?? ""}
        max={to}
        onChange={(event) => onChange({ from: event.target.value, to })}
      />
      <span className="text-ink-soft" aria-hidden>
        –
      </span>
      <input
        type="date"
        aria-label={`${legend} to`}
        className={inputClasses}
        value={to ?? ""}
        min={from}
        onChange={(event) => onChange({ from, to: event.target.value })}
      />
    </fieldset>
  );
}
