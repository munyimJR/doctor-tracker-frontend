"use client";

import { ArrowRight, Plus, SearchX } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { DataTable, type Column } from "@/components/shared/data-table";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { FilterBar } from "@/components/shared/filter-bar";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Select } from "@/components/ui/form-controls";
import { PAGE_SIZE } from "@/config/pagination";
import { useFormOptions } from "@/features/options/hooks";
import { useClampPage } from "@/hooks/use-clamp-page";
import { readDate, readPage, useUrlParams } from "@/hooks/use-url-params";
import { formatDate, pluralize } from "@/lib/format";
import { useDoctors } from "../hooks";
import type { Doctor } from "../types";
import { DoctorFormDrawer } from "./doctor-form-drawer";

function DoctorName({ doctor }: { doctor: Doctor }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={doctor.name} />
      <div className="min-w-0">
        <Link
          href={`/doctors/${doctor.id}`}
          className="block truncate font-semibold hover:text-primary-600"
        >
          {doctor.name}
        </Link>
        <p className="truncate text-xs text-ink-soft">{doctor.email}</p>
      </div>
    </div>
  );
}

const columns: Column<Doctor>[] = [
  { id: "doctor", header: "Doctor", cell: (doctor) => <DoctorName doctor={doctor} /> },
  {
    id: "specialization",
    header: "Specialization",
    cell: (doctor) => <Badge tone="primary">{doctor.specialization}</Badge>,
  },
  {
    id: "hospital",
    header: "Hospital / phone",
    cell: (doctor) => (
      <>
        <p className="font-medium">{doctor.hospital}</p>
        <p className="text-xs whitespace-nowrap text-ink-soft">{doctor.phone}</p>
      </>
    ),
  },
  { id: "patients", header: "Patients", cell: (doctor) => doctor.patientCount },
  {
    id: "added",
    header: "Added",
    cell: (doctor) => (
      <span className="whitespace-nowrap">{formatDate(doctor.createdAt)}</span>
    ),
  },
  {
    id: "actions",
    header: "Profile",
    align: "right",
    cell: (doctor) => (
      <Link
        href={`/doctors/${doctor.id}`}
        aria-label={`View ${doctor.name}`}
        className={buttonClasses({ variant: "secondary", size: "icon" })}
      >
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    ),
  },
];

function renderDoctorCard(doctor: Doctor) {
  return (
    <article className="space-y-3">
      <DoctorName doctor={doctor} />
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="primary">{doctor.specialization}</Badge>
        <Badge>{pluralize(doctor.patientCount, "patient")}</Badge>
      </div>
      <p className="text-sm text-ink-soft">
        {doctor.hospital} · {doctor.phone}
      </p>
      <p className="text-xs text-ink-soft">Added {formatDate(doctor.createdAt)}</p>
    </article>
  );
}

export function DoctorsView() {
  const { searchParams, setParams, resetParams } = useUrlParams();
  const { specializations, hospitals } = useFormOptions();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const params = {
    page: readPage(searchParams),
    limit: PAGE_SIZE,
    search: searchParams.get("search") ?? undefined,
    specialization: searchParams.get("specialization") ?? undefined,
    hospital: searchParams.get("hospital") ?? undefined,
    from: readDate(searchParams, "from"),
    to: readDate(searchParams, "to"),
  };
  const hasActiveFilters = Boolean(
    params.search || params.specialization || params.hospital || params.from || params.to,
  );

  const { data, error, isPlaceholderData, refetch } = useDoctors(params);
  const goToPage = useCallback((page: number) => setParams({ page }), [setParams]);
  useClampPage(isPlaceholderData ? undefined : data?.meta, params.page, goToPage);

  return (
    <>
      <PageHeader
        title="Doctors"
        description="Manage your medical team and their assigned patients."
        action={
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus className="size-4" aria-hidden />
            Add doctor
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <FilterBar hasActiveFilters={hasActiveFilters} onReset={resetParams}>
          <SearchInput
            className="w-full xl:w-72"
            label="Search doctors"
            placeholder="Search by name or email"
            value={params.search ?? ""}
            onSearch={(search) => setParams({ search })}
          />
          <Select
            className="w-full sm:w-52"
            aria-label="Specialization"
            value={params.specialization ?? ""}
            onChange={(event) => setParams({ specialization: event.target.value })}
          >
            <option value="">All specializations</option>
            {specializations.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
          <Select
            className="w-full sm:w-56"
            aria-label="Hospital"
            value={params.hospital ?? ""}
            onChange={(event) => setParams({ hospital: event.target.value })}
          >
            <option value="">All hospitals</option>
            {hospitals.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
          <DateRangeFilter
            className="w-full sm:w-auto"
            legend="Added"
            from={params.from}
            to={params.to}
            onChange={setParams}
          />
        </FilterBar>

        <DataTable
          caption="Doctors"
          columns={columns}
          rows={data?.data}
          getRowId={(doctor) => doctor.id}
          renderCard={renderDoctorCard}
          isRefreshing={isPlaceholderData}
          errorMessage={error?.message}
          onRetry={() => refetch()}
          emptyState={
            <EmptyState
              icon={SearchX}
              title="No doctors found"
              description={
                hasActiveFilters
                  ? "Try a different search or reset the filters."
                  : "Add your first doctor to get started."
              }
            />
          }
        />
        {data && !error && (
          <Pagination meta={data.meta} itemLabel="doctors" onPageChange={goToPage} />
        )}
      </Card>

      <DoctorFormDrawer open={isFormOpen} onOpenChange={setIsFormOpen} />
    </>
  );
}
