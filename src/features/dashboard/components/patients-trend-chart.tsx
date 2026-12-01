"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { pluralize } from "@/lib/format";
import type { Interval, PeriodCount } from "../types";
import { AXIS_PROPS, ScreenReaderTable, TooltipCard } from "./chart-parts";

const SHORT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short", year: "2-digit" });

function formatPeriod(period: string, interval: Interval) {
  // The time part makes the date local; a bare date would be read as UTC.
  const date = new Date(`${period}T00:00:00`);
  return interval === "month" ? MONTH.format(date) : SHORT.format(date);
}

export function PatientsTrendChart({
  data,
  interval,
}: {
  data: PeriodCount[];
  interval: Interval;
}) {
  const points = data.map((point) => ({
    label: formatPeriod(point.period, interval),
    count: point.count,
  }));
  const title = (label: string) => (interval === "week" ? `Week of ${label}` : label);

  return (
    <>
      <div className="h-72" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <defs>
              <linearGradient id="patients-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.24} />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--color-muted)" />
            <XAxis dataKey="label" {...AXIS_PROPS} minTickGap={24} tickMargin={8} />
            <YAxis {...AXIS_PROPS} allowDecimals={false} />
            <Tooltip
              cursor={{ stroke: "var(--color-line-strong)" }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <TooltipCard
                    title={title(String(label))}
                    value={pluralize(Number(payload[0].value), "new patient")}
                  />
                ) : null
              }
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="var(--chart-1)"
              strokeWidth={2}
              fill="url(#patients-fill)"
              activeDot={{ r: 5, stroke: "var(--color-surface)", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <ScreenReaderTable
        caption="New patients over time"
        rows={points.map((point) => ({ label: title(point.label), value: point.count }))}
      />
    </>
  );
}
