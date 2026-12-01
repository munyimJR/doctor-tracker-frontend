import { cn } from "@/lib/cn";

type DateRangeFilterProps = {
  legend: string;
  from?: string;
  to?: string;
  onChange: (range: { from?: string; to?: string }) => void;
  className?: string;
};

const inputClasses =
  "min-w-0 flex-1 bg-transparent text-sm text-ink focus:outline-none cursor-pointer";

/** "From – to" date range built on the browser's own calendar picker. */
export function DateRangeFilter({
  legend,
  from,
  to,
  onChange,
  className,
}: DateRangeFilterProps) {
  return (
    <fieldset
      className={cn(
        "flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-3 focus-within:border-primary-500 focus-within:ring-3 focus-within:ring-primary-100",
        className,
      )}
    >
      <legend className="sr-only">{legend}</legend>
      <span className="text-xs font-semibold whitespace-nowrap text-ink-soft">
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
