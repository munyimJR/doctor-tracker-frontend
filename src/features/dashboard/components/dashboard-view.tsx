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
import { AgeGroupsChart } from "./age-groups-chart";
import { CategoryBarChart } from "./category-bar-chart";
import { DashboardFilters } from "./dashboard-filters";
import { DashboardSkeleton } from "./dashboard-skeleton";
import { PatientStatusDonut } from "./patient-status-donut";
import { PatientsTrendChart } from "./patients-trend-chart";
import { RecentPatients } from "./recent-patients";
import { StatCard } from "./stat-card";
import { TopDoctors } from "./top-doctors";

export function DashboardView() {
  const { searchParams, setParams } = useUrlParams();
  const params = readDashboardParams(searchParams);
  const { data, error, isPlaceholderData, refetch } = useDashboardStats(params);

  return (
    <>
      <PageHeader
        title="Practice analytics"
        description="Monitor patient registrations, doctor caseloads and clinical trends for the selected period."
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
          value={totals.doctors}
          note={`${formatNumber(totals.newDoctors)} added in this period`}
          icon={Stethoscope}
        />
        <StatCard
          label="Total patients"
          value={totals.patients}
          note="All registered patients"
          icon={Users}
        />
        <StatCard
          label="New patients"
          value={totals.newPatients}
          note="Registered in this period"
          icon={UserPlus}
        />
        <StatCard
          label="Patients per doctor"
          value={totals.averagePatientsPerDoctor}
          note="Average caseload"
          icon={Activity}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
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

        <PatientStatusDonut
          data={stats.statuses}
          patientsHref={`/patients?from=${params.from}&to=${params.to}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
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
          <CardHeader title="Patients by age" description="New patients in this period" />
          <div className="p-5">
            {totals.newPatients > 0 ? (
              <AgeGroupsChart groups={stats.ageGroups} />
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

        <Card>
          <CardHeader
            title="Patients by specialization"
            description="New patients in this period"
          />
          <div className="p-5">
            {stats.patientsBySpecialization.length > 0 ? (
              <CategoryBarChart
                caption="Patients by specialization"
                data={stats.patientsBySpecialization}
                unit="patient"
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
              className="text-sm font-semibold text-link hover:text-link-strong"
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
