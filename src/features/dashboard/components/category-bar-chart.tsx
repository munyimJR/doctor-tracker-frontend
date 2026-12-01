"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { pluralize } from "@/lib/format";
import type { NamedCount } from "../types";
import { AXIS_PROPS, ScreenReaderTable, TooltipCard } from "./chart-parts";

const ROW_HEIGHT = 36;

type CategoryBarChartProps = {
  /** Describes the data for screen readers. */
  caption: string;
  data: NamedCount[];
  /** Singular noun shown in the tooltip, such as "doctor". */
  unit: string;
};

/** Horizontal bars, which leave room to read long category names. */
export function CategoryBarChart({ caption, data, unit }: CategoryBarChartProps) {
  return (
    <>
      <div style={{ height: data.length * ROW_HEIGHT }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 32, bottom: 0, left: 0 }}
          >
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" width={148} {...AXIS_PROPS} />
            <Tooltip
              cursor={{ fill: "var(--color-canvas)" }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <TooltipCard
                    title={String(label)}
                    value={pluralize(Number(payload[0].value), unit)}
                  />
                ) : null
              }
            />
            <Bar
              dataKey="count"
              fill="var(--chart-1)"
              barSize={14}
              radius={[0, 4, 4, 0]}
              label={{ position: "right", fill: "var(--color-ink)", fontSize: 12 }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ScreenReaderTable
        caption={caption}
        rows={data.map((item) => ({ label: item.name, value: item.count }))}
      />
    </>
  );
}
