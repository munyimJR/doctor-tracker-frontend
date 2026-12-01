"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { pluralize } from "@/lib/format";
import type { AgeGroup } from "../types";
import { AXIS_PROPS, ScreenReaderTable, TooltipCard } from "./chart-parts";

type TickProps = {
  x?: number;
  y?: number;
  payload?: { value: string };
  groups: AgeGroup[];
};

/** Group name with its age range underneath, so the bands can be read at a glance. */
function AgeTick({ x = 0, y = 0, payload, groups }: TickProps) {
  const group = groups.find((item) => item.name === payload?.value);

  return (
    <text x={x} y={y} textAnchor="middle" fontSize={12}>
      <tspan x={x} dy={16} fill="var(--color-ink)" fontWeight={600}>
        {group?.name}
      </tspan>
      <tspan x={x} dy={16} fill="var(--color-ink-soft)">
        {group?.range} yrs
      </tspan>
    </text>
  );
}

/** Patients by age band: a few ordered columns, labeled with their exact counts. */
export function AgeGroupsChart({ groups }: { groups: AgeGroup[] }) {
  return (
    <>
      <div className="h-64" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={groups} margin={{ top: 20, right: 8, bottom: 8, left: -16 }}>
            <CartesianGrid vertical={false} stroke="var(--color-muted)" />
            <XAxis
              dataKey="name"
              {...AXIS_PROPS}
              interval={0}
              height={44}
              tick={<AgeTick groups={groups} />}
            />
            <YAxis {...AXIS_PROPS} allowDecimals={false} />
            <Tooltip
              cursor={{ fill: "var(--color-canvas)" }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                const group = groups.find((item) => item.name === label);
                return (
                  <TooltipCard
                    title={`${label} · ${group?.range} yrs`}
                    value={pluralize(Number(payload[0].value), "patient")}
                  />
                );
              }}
            />
            <Bar
              dataKey="count"
              fill="var(--chart-1)"
              maxBarSize={44}
              radius={[4, 4, 0, 0]}
              label={{ position: "top", fill: "var(--color-ink)", fontSize: 12 }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ScreenReaderTable
        caption="Patients by age group"
        rows={groups.map((group) => ({
          label: `${group.name}, ${group.range} years`,
          value: group.count,
        }))}
      />
    </>
  );
}
