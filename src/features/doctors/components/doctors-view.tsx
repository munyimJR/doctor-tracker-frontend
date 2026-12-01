"use client";

import { ArrowRight, Plus, SearchX } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DataTable, type Column } from "@/components/shared/data-table";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { FilterSelect } from "@/components/shared/filter-select";
import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { TableToolbar, type FilterChip } from "@/components/shared/table-toolbar";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { PAGE_SIZE } from "@/config/pagination";
import { useFormOptions } from "@/features/options/hooks";
import { useClampPage } from "@/hooks/use-clamp-page";
import { useTableSort } from "@/hooks/use-table-sort";
import { readDate, readPage, useUrlParams } from "@/hooks/use-url-params";
import { formatDate, formatRange, pluralize } from "@/lib/format";
import { useDoctors } from "../hooks";
import { DOCTOR_SORT_FIELDS, type Doctor } from "../types";
import { DoctorFormDrawer } from "./doctor-form-drawer";

function DoctorName({ doctor }: { doctor: Doctor }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={doctor.name} />
      <div className="min-w-0">
        <Link
          href={`/doctors/${doctor.id}`}
          className="block truncate font-semibold hover:text-link"
        >
          {doctor.name}
        </Link>
        <p className="truncate text-xs text-ink-soft">{doctor.email}</p>
      </div>
    </div>
  );
}

const columns: Column<Doctor>[] = [
  {
    id: "doctor",
    header: "Doctor",
    width: 14,
    sortKey: "name",
    cell: (doctor) => <DoctorName doctor={doctor} />,
  },
  {
    id: "specialization",
    header: "Specialization",
    width: 10,
    sortKey: "specialization",
    cell: (doctor) => <Badge tone="primary">{doctor.specialization}</Badge>,
  },
  {
    id: "hospital",
    header: "Hospital / phone",
    width: 13,
    sortKey: "hospital",
    sortLabels: { asc: "Hospital (A–Z)", desc: "Hospital (Z–A)" },
    cell: (doctor) => (
      <>
        <p className="truncate font-medium" title={doctor.hospital}>
          {doctor.hospital}
        </p>
        <p className="truncate text-xs text-ink-soft">{doctor.phone}</p>
      </>
    ),
  },
  {
    id: "patients",
    header: "Patients",
    width: 6,
    cell: (doctor) => doctor.patientCount,
  },
  {
    id: "added",
    header: "Added",
    width: 8,
    sortKey: "createdAt",
    firstSortOrder: "desc",
    sortLabels: { asc: "Added (oldest first)", desc: "Added (newest first)" },
    cell: (doctor) => (
      <span className="whitespace-nowrap">{formatDate(doctor.createdAt)}</span>
    ),
  },
  {
    id: "actions",
    header: "Profile",
    width: 6,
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
  const { searchParams, setParams } = useUrlParams();
  const sorting = useTableSort(searchParams, setParams, DOCTOR_SORT_FIELDS);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const params = {
    page: readPage(searchParams),
    limit: PAGE_SIZE,
    search: searchParams.get("search") ?? undefined,
    specialization: searchParams.get("specialization") ?? undefined,
    hospital: searchParams.get("hospital") ?? undefined,
    from: readDate(searchParams, "from"),
    to: readDate(searchParams, "to"),
    ...sorting.apiSort,
  };
  const hasDateRange = Boolean(params.from || params.to);
  const chips: FilterChip[] = [
    ...(params.specialization
      ? [
          {
            id: "specialization",
            label: `Specialization: ${params.specialization}`,
            onRemove: () => setParams({ specialization: null }),
          },
        ]
      : []),
    ...(params.hospital
      ? [
          {
            id: "hospital",
            label: `Hospital: ${params.hospital}`,
            onRemove: () => setParams({ hospital: null }),
          },
        ]
      : []),
    ...(hasDateRange
      ? [
          {
            id: "added",
            label: `Added: ${formatRange(params.from, params.to)}`,
            onRemove: () => setParams({ from: null, to: null }),
          },
        ]
      : []),
  ];
  const hasActiveFilters = chips.length > 0 || Boolean(params.search);
  const clearFilters = () =>
    setParams({
      search: null,
      specialization: null,
      hospital: null,
      from: null,
      to: null,
    });

  const { data, error, isPlaceholderData, refetch } = useDoctors(params);
  const goToPage = (page: number) => setParams({ page });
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
        <TableToolbar
          hasActiveFilters={hasActiveFilters}
          chips={chips}
          onReset={clearFilters}
          search={
            <SearchInput
              label="Search doctors"
              placeholder="Search by name or email"
              value={params.search ?? ""}
              onSearch={(search) => setParams({ search })}
            />
          }
          filters={
            <>
              <SpecializationFilter
                value={params.specialization ?? ""}
                onChange={(specialization) => setParams({ specialization })}
              />
              <HospitalFilter
                value={params.hospital ?? ""}
                onChange={(hospital) => setParams({ hospital })}
              />
              <DateRangeFilter
                layout="stacked"
                legend="Added"
                from={params.from}
                to={params.to}
                onChange={setParams}
              />
            </>
          }
        />

        <DataTable
          caption="Doctors"
          columns={columns}
          rows={data?.data}
          getRowId={(doctor) => doctor.id}
          renderCard={renderDoctorCard}
          isRefreshing={isPlaceholderData}
          sort={sorting.active}
          onSortChange={sorting.change}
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

/*
 * These dropdowns load their options when the Filter panel opens, not when the page
 * loads, so a visitor who never opens the panel never makes the request.
 */
function SpecializationFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { specializations } = useFormOptions();
  return (
    <FilterSelect
      label="Specialization"
      allLabel="All specializations"
      value={value}
      options={specializations}
      onChange={onChange}
    />
  );
}

function HospitalFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { hospitals } = useFormOptions();
  return (
    <FilterSelect
      label="Hospital"
      allLabel="All hospitals"
      value={value}
      options={hospitals}
      onChange={onChange}
    />
  );
}
