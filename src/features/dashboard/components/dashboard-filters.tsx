import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { cn } from "@/lib/cn";
import { countDays, lastDays, MAX_DAILY_POINTS, RANGE_PRESETS } from "../date-range";
import { INTERVALS, type DashboardParams, type Interval } from "../types";

const INTERVAL_LABELS: Record<Interval, string> = {
  day: "Daily",
  week: "Weekly",
  month: "Monthly",
};

type DashboardFiltersProps = {
  params: DashboardParams;
  onChange: (changes: Partial<DashboardParams>) => void;
};

/** One row of controls that scopes every date-based figure below it. */
export function DashboardFilters({ params, onChange }: DashboardFiltersProps) {
  const isTooLongForDays = countDays(params.from, params.to) > MAX_DAILY_POINTS;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <SegmentedControl
        label="Quick date range"
        options={RANGE_PRESETS.map((preset) => {
          const range = lastDays(preset.days);
          return {
            label: preset.label,
            isActive: range.from === params.from && range.to === params.to,
            onSelect: () => onChange({ ...range, interval: preset.interval }),
          };
        })}
      />
      <DateRangeFilter
        className="w-full sm:w-auto"
        legend="Range"
        from={params.from}
        to={params.to}
        onChange={onChange}
      />
      <SegmentedControl
        label="Group by"
        options={INTERVALS.map((interval) => ({
          label: INTERVAL_LABELS[interval],
          isActive: params.interval === interval,
          isDisabled: interval === "day" && isTooLongForDays,
          onSelect: () => onChange({ interval }),
        }))}
      />
    </div>
  );
}

type SegmentedControlProps = {
  label: string;
  options: {
    label: string;
    isActive: boolean;
    isDisabled?: boolean;
    onSelect: () => void;
  }[];
};

function SegmentedControl({ label, options }: SegmentedControlProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex h-10 max-w-full items-center gap-0.5 overflow-x-auto rounded-lg border border-line bg-surface p-1 sm:gap-1"
    >
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.isActive}
          disabled={option.isDisabled}
          onClick={option.onSelect}
          className={cn(
            "h-full rounded-md px-2.5 text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-40 sm:px-3",
            option.isActive
              ? "bg-primary-500 text-white"
              : "text-ink-soft hover:bg-muted hover:text-ink",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
