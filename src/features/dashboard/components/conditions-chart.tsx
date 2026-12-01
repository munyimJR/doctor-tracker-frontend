"use client";

import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatNumber, pluralize } from "@/lib/format";
import type { NamedCount } from "../types";
import { TooltipCard } from "./chart-parts";

/** Five named slices stay readable; the rest are grouped as "Other". */
const SLICE_COLORS = [1, 2, 3, 4, 5].map((slot) => `var(--chart-${slot})`);

function toSlices(conditions: NamedCount[]) {
  const slices = conditions.slice(0, SLICE_COLORS.length).map((condition, index) => ({
    ...condition,
    fill: SLICE_COLORS[index],
  }));
  const otherCount = conditions
    .slice(SLICE_COLORS.length)
    .reduce((sum, condition) => sum + condition.count, 0);

  return otherCount > 0
    ? [...slices, { name: "Other", count: otherCount, fill: "var(--chart-other)" }]
    : slices;
}

export function ConditionsChart({ conditions }: { conditions: NamedCount[] }) {
  const slices = toSlices(conditions);
  const total = slices.reduce((sum, slice) => sum + slice.count, 0);

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row lg:flex-col 2xl:flex-row">
      <div className="relative size-48 shrink-0" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="count"
              nameKey="name"
              innerRadius="68%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              stroke="var(--color-surface)"
              strokeWidth={2}
            />
            <Tooltip
              wrapperStyle={{ zIndex: 10 }}
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <TooltipCard
                    title={String(payload[0].name)}
                    value={pluralize(Number(payload[0].value), "patient")}
                  />
                ) : null
              }
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-extrabold">
            {formatNumber(total)}
          </span>
          <span className="text-xs text-ink-soft">patients</span>
        </div>
      </div>

      {/* The legend carries the exact values, so color is never the only cue. */}
      <ul className="w-full min-w-0 space-y-2.5">
        {slices.map((slice) => (
          <li key={slice.name} className="flex items-center gap-2.5 text-sm">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: slice.fill }}
              aria-hidden
            />
            <span className="min-w-0 flex-1 truncate">{slice.name}</span>
            <span className="font-semibold">{formatNumber(slice.count)}</span>
            <span className="w-10 text-right text-xs text-ink-soft">
              {Math.round((slice.count / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
