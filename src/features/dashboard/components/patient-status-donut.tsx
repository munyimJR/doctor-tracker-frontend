"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
  type PieSectorShapeProps,
} from "recharts";
import { STATUS_LABELS } from "@/features/patients/labels";
import type { PatientStatus } from "@/features/patients/types";
import { cn } from "@/lib/cn";
import { formatNumber, pluralize } from "@/lib/format";
import { toPercentages } from "../percentages";
import type { DashboardStats } from "../types";

/** A color belongs to a status, whatever its size or position. */
const STATUS_COLORS: Record<PatientStatus, string> = {
  under_treatment: "var(--status-under-treatment)",
  stable: "var(--status-stable)",
  follow_up: "var(--status-follow-up)",
};

/** How far the highlighted segment grows, in pixels. */
const ACTIVE_GROWTH = 4;
const DIMMED_OPACITY = 0.6;

type Slice = {
  status: PatientStatus;
  name: string;
  count: number;
  percentage: number;
  fill: string;
};

function toSlices(statuses: DashboardStats["statuses"]): Slice[] {
  const percentages = toPercentages(statuses.map((item) => item.count));

  return statuses.map(({ status, count }, index) => ({
    status,
    count,
    name: STATUS_LABELS[status],
    percentage: percentages[index],
    fill: STATUS_COLORS[status],
  }));
}

type PatientStatusDonutProps = {
  data: DashboardStats["statuses"];
  /** The patient list for the same period, offered in the card menu. */
  patientsHref: string;
};

export function PatientStatusDonut({ data, patientsHref }: PatientStatusDonutProps) {
  // Shared by the chart and the legend, so highlighting works in both directions.
  const [activeStatus, setActiveStatus] = useState<PatientStatus | null>(null);

  const slices = toSlices(data);
  const total = slices.reduce((sum, slice) => sum + slice.count, 0);
  const summary = slices
    .map((slice) => `${slice.name}: ${slice.count}, ${slice.percentage}%`)
    .join(". ");

  return (
    <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold">Patient status</h2>
          <p className="mt-0.5 text-sm text-ink-soft">New patients in this period</p>
        </div>
        <CardMenu patientsHref={patientsHref} />
      </header>

      {total === 0 ? (
        <p className="py-16 text-center text-sm text-ink-soft">
          No patients were registered in this period.
        </p>
      ) : (
        <>
          <div
            role="img"
            aria-label={`Patient status of ${pluralize(total, "new patient")}. ${summary}.`}
            className="relative mx-auto mt-4 aspect-square w-full max-w-56"
          >
            <ResponsiveContainer width="100%" height="100%">
              {/* The label and the legend carry the content for keyboard users. */}
              <PieChart accessibilityLayer={false}>
                <Pie
                  data={slices.filter((slice) => slice.count > 0)}
                  dataKey="count"
                  nameKey="name"
                  innerRadius="65%"
                  outerRadius="90%"
                  cornerRadius={8}
                  paddingAngle={3}
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                  rootTabIndex={-1}
                  animationDuration={800}
                  onMouseEnter={(sector) =>
                    setActiveStatus((sector.payload as Slice).status)
                  }
                  onMouseLeave={() => setActiveStatus(null)}
                  shape={(sector: PieSectorShapeProps) => {
                    const { status } = sector.payload as Slice;
                    const isActive = status === activeStatus;
                    const isDimmed = activeStatus !== null && !isActive;

                    return (
                      <Sector
                        {...sector}
                        outerRadius={
                          Number(sector.outerRadius) + (isActive ? ACTIVE_GROWTH : 0)
                        }
                        opacity={isDimmed ? DIMMED_OPACITY : 1}
                        className="transition-opacity"
                      />
                    );
                  }}
                />
                <Tooltip
                  // Pinned above the ring, so it never covers the total. It follows
                  // the pointer sideways and stays inside the chart's width.
                  position={{ y: -20 }}
                  wrapperStyle={{ zIndex: 10 }}
                  content={({ active, payload }) =>
                    active && payload?.length ? (
                      <StatusTooltip slice={payload[0].payload as Slice} />
                    ) : null
                  }
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold">{formatNumber(total)}</span>
              <span className="text-sm text-ink-soft">patients</span>
            </div>
          </div>

          <ul aria-label="Patient status legend" className="mt-4 space-y-1">
            {slices.map((slice) => (
              <li
                key={slice.status}
                tabIndex={0}
                onMouseEnter={() => setActiveStatus(slice.status)}
                onMouseLeave={() => setActiveStatus(null)}
                onFocus={() => setActiveStatus(slice.status)}
                onBlur={() => setActiveStatus(null)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm transition-colors",
                  activeStatus === slice.status && "bg-muted",
                )}
              >
                <Dot color={slice.fill} />
                <span className="min-w-0 truncate">{slice.name}</span>
                <span className="font-bold">{formatNumber(slice.count)}</span>
                <span className="ml-auto text-ink-soft">{slice.percentage}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Dot({ color }: { color: string }) {
  return (
    <span
      aria-hidden
      className="size-2.5 shrink-0 rounded-full"
      style={{ background: color }}
    />
  );
}

function StatusTooltip({ slice }: { slice: Slice }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-sm whitespace-nowrap shadow-md">
      <Dot color={slice.fill} />
      <span>{slice.name}</span>
      <span className="font-bold">{formatNumber(slice.count)}</span>
      <span className="text-ink-soft">{slice.percentage}%</span>
    </div>
  );
}

function CardMenu({ patientsHref }: { patientsHref: string }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label="Patient status options"
        className="-mt-1 -mr-1 rounded-lg p-1.5 text-ink-soft hover:bg-muted hover:text-ink"
      >
        <MoreHorizontal className="size-5" aria-hidden />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          className="z-30 min-w-48 rounded-xl border border-line bg-surface p-1 shadow-md"
        >
          <DropdownMenu.Item asChild>
            <Link
              href={patientsHref}
              className="block cursor-pointer rounded-lg px-3 py-2 text-sm outline-none data-highlighted:bg-muted"
            >
              View these patients
            </Link>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
