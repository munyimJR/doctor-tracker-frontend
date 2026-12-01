"use client";

import { Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { STATUS_LABELS } from "@/features/patients/labels";
import type { PatientStatus } from "@/features/patients/types";
import { formatNumber, pluralize } from "@/lib/format";
import type { DashboardStats } from "../types";
import { TooltipCard } from "./chart-parts";

/** A color belongs to a status, whatever its size or position. */
const STATUS_COLORS: Record<PatientStatus, string> = {
  stable: "var(--chart-1)",
  follow_up: "var(--chart-2)",
  under_treatment: "var(--chart-3)",
};

export function StatusChart({ statuses }: { statuses: DashboardStats["statuses"] }) {
  const slices = statuses.map(({ status, count }) => ({
    name: STATUS_LABELS[status],
    count,
    fill: STATUS_COLORS[status],
  }));
  const total = slices.reduce((sum, slice) => sum + slice.count, 0);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative size-48" aria-hidden>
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
      <ul className="w-full space-y-2.5">
        {slices.map((slice) => (
          <li key={slice.name} className="flex items-center gap-2.5 text-sm">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: slice.fill }}
              aria-hidden
            />
            <span className="flex-1">{slice.name}</span>
            <span className="font-semibold">{formatNumber(slice.count)}</span>
            <span className="w-10 text-right text-xs text-ink-soft">
              {total > 0 ? Math.round((slice.count / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
