"use client";

import { Activity, Stethoscope, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { useUrlParams } from "@/hooks/use-url-params";
import { cn } from "@/lib/cn";
import { formatDate, formatNumber, pluralize } from "@/lib/format";
import { readDashboardParams } from "../date-range";
import { useDashboardStats } from "../hooks";
import type { DashboardParams, DashboardStats } from "../types";
import { CategoryBarChart } from "./category-bar-chart";
import { DashboardFilters } from "./dashboard-filters";
import { DashboardSkeleton } from "./dashboard-skeleton";
import { PatientsTrendChart } from "./patients-trend-chart";
import { RecentPatients } from "./recent-patients";
import { StatCard } from "./stat-card";
import { StatusChart } from "./status-chart";
import { TopDoctors } from "./top-doctors";

export function DashboardView() {
  const { searchParams, setParams } = useUrlParams();
  const params = readDashboardParams(searchParams);
  const { data, error, isPlaceholderData, refetch } = useDashboardStats(params);

  return (
    <>
      <PageHeader
        title="Practice overview"
        description="A clear view of your doctors, patients and practice growth."
      />
      <DashboardFilters
        params={params}
        // The current range is written too, so one change never resets another.
        onChange={(changes) => setParams({ ...params, ...changes })}
      />

      {error ? (
        <Card>
          <ErrorState message={error.message} onRetry={() => refetch()} />
        </Card>
      ) : !data ? (
        <DashboardSkeleton />
      ) : (
        <div
          aria-busy={isPlaceholderData}
          className={cn(
            "space-y-6 transition-opacity",
            isPlaceholderData && "opacity-60",
          )}
        >
          <DashboardContent stats={data} params={params} />
        </div>
      )}
    </>
  );
}

function DashboardContent({
  stats,
  params,
}: {
  stats: DashboardStats;
  params: DashboardParams;
}) {
  const { totals } = stats;
  const range = `${formatDate(`${params.from}T00:00:00`)} – ${formatDate(`${params.to}T00:00:00`)}`;
  const noData = (
    <EmptyState title="Nothing to show" description="No records match this period." />
  );

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Total doctors"
          value={formatNumber(totals.doctors)}
          note={`${formatNumber(totals.newDoctors)} added in this period`}
          icon={Stethoscope}
        />
        <StatCard
          label="Total patients"
          value={formatNumber(totals.patients)}
          note="All registered patients"
          icon={Users}
        />
        <StatCard
          label="New patients"
          value={formatNumber(totals.newPatients)}
          note="Registered in this period"
          icon={UserPlus}
        />
        <StatCard
          label="Patients per doctor"
          value={formatNumber(totals.averagePatientsPerDoctor)}
          note="Average caseload"
          icon={Activity}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="New patients"
            description={`${pluralize(totals.newPatients, "registration")} · ${range}`}
          />
          <div className="p-5">
            {totals.newPatients > 0 ? (
              <PatientsTrendChart
                data={stats.patientsOverTime}
                interval={params.interval}
              />
            ) : (
              noData
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Patient status" description="New patients in this period" />
          <div className="p-5">
            {totals.newPatients > 0 ? <StatusChart statuses={stats.statuses} /> : noData}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader title="Patients per doctor" description="Largest caseloads" />
          <div className="p-5">
            {stats.topDoctors.length > 0 ? (
              <TopDoctors doctors={stats.topDoctors} />
            ) : (
              noData
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Top conditions" description="New patients in this period" />
          <div className="p-5">
            {stats.conditions.length > 0 ? (
              <CategoryBarChart
                caption="Most common conditions"
                data={stats.conditions.slice(0, 8)}
                unit="patient"
              />
            ) : (
              noData
            )}
          </div>
        </Card>

        <Card className="lg:col-span-2 xl:col-span-1">
          <CardHeader title="Specializations" description="Doctors in each field" />
          <div className="p-5">
            {stats.specializations.length > 0 ? (
              <CategoryBarChart
                caption="Doctors by specialization"
                data={stats.specializations}
                unit="doctor"
              />
            ) : (
              noData
            )}
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader
          title="Recently added patients"
          description="Latest registrations across your practice"
          action={
            <Link
              href="/patients"
              className="text-sm font-semibold text-primary-600 hover:text-primary-700"
            >
              View all patients
            </Link>
          }
        />
        <div className="mt-3 border-t border-line">
          {stats.recentPatients.length > 0 ? (
            <RecentPatients patients={stats.recentPatients} />
          ) : (
            noData
          )}
        </div>
      </Card>
    </>
  );
}
