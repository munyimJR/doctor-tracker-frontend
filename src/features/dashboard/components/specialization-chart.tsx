"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { pluralize } from "@/lib/format";
import type { NamedCount } from "../types";
import { AXIS_PROPS, ScreenReaderTable, TooltipCard } from "./chart-parts";

const ROW_HEIGHT = 36;

export function SpecializationChart({ data }: { data: NamedCount[] }) {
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
            <YAxis type="category" dataKey="name" width={128} {...AXIS_PROPS} />
            <Tooltip
              cursor={{ fill: "var(--color-canvas)" }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <TooltipCard
                    title={String(label)}
                    value={pluralize(Number(payload[0].value), "doctor")}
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
        caption="Doctors by specialization"
        rows={data.map((item) => ({ label: item.name, value: item.count }))}
      />
    </>
  );
}
