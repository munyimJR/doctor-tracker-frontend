import { readDate } from "@/hooks/use-url-params";
import { toDateParam } from "@/lib/format";
import { INTERVALS, type DashboardParams, type Interval } from "./types";

export const RANGE_PRESETS: { label: string; days: number; interval: Interval }[] = [
  { label: "7 days", days: 7, interval: "day" },
  { label: "30 days", days: 30, interval: "day" },
  { label: "90 days", days: 90, interval: "week" },
  { label: "12 months", days: 365, interval: "month" },
];

const DEFAULT_PRESET = RANGE_PRESETS[1];
/** Longer ranges would draw more daily points than a chart can show clearly. */
export const MAX_DAILY_POINTS = 120;
const DAY_MS = 86_400_000;

/** The first and last day of a range that ends today. */
export function lastDays(days: number) {
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  return { from: toDateParam(from), to: toDateParam(new Date()) };
}

export function countDays(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS) + 1;
}

/** Builds valid dashboard parameters from whatever the URL contains. */
export function readDashboardParams(searchParams: URLSearchParams): DashboardParams {
  const fallback = lastDays(DEFAULT_PRESET.days);
  const to = readDate(searchParams, "to") ?? fallback.to;
  let from = readDate(searchParams, "from") ?? fallback.from;
  if (from > to) from = to;

  const requested = INTERVALS.find((item) => item === searchParams.get("interval"));
  let interval = requested ?? DEFAULT_PRESET.interval;
  if (interval === "day" && countDays(from, to) > MAX_DAILY_POINTS) interval = "week";

  return { from, to, interval };
}
