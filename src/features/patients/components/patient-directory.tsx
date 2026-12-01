"use client";

import { SearchX } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/shared/data-table";
import { DateRangeFilter } from "@/components/shared/date-range-filter";
import { Pagination } from "@/components/shared/pagination";
import { FilterSelect } from "@/components/shared/filter-select";
import { SearchInput } from "@/components/shared/search-input";
import {
  FilterField,
  TableToolbar,
  type FilterChip,
} from "@/components/shared/table-toolbar";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/feedback";
import { Select } from "@/components/ui/form-controls";
import { PAGE_SIZE } from "@/config/pagination";
import { useDoctorOptions } from "@/features/doctors/hooks";
import { useFormOptions } from "@/features/options/hooks";
import { useClampPage } from "@/hooks/use-clamp-page";
import { useTableSort } from "@/hooks/use-table-sort";
import { readDate, readPage, useUrlParams } from "@/hooks/use-url-params";
import { formatDate, formatRange } from "@/lib/format";
import { useDeletePatient, usePatients } from "../hooks";
import { STATUS_LABELS } from "../labels";
import {
  PATIENT_SORT_FIELDS,
  PATIENT_STATUSES,
  type Patient,
  type PatientStatus,
} from "../types";
import { PatientActions, PatientName, StatusBadge } from "./patient-cells";
import { PatientFormDrawer, type DoctorReference } from "./patient-form-drawer";

/** Which form is open: a new patient, an existing one, or none. */
type FormState = { patient?: Patient } | null;

type PatientDirectoryProps = {
  /** Limits the list to one doctor, as on the doctor profile. */
  doctor?: DoctorReference;
  /** Heading above the list. It receives the action that opens an empty form. */
  renderHeader: (openCreateForm: () => void) => ReactNode;
};

/** Patient list with search, filters, pagination, add, edit and delete. */
export function PatientDirectory({ doctor, renderHeader }: PatientDirectoryProps) {
  const { searchParams, setParams } = useUrlParams();
  const sorting = useTableSort(searchParams, setParams, PATIENT_SORT_FIELDS);
  const [form, setForm] = useState<FormState>(null);
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);
  const deletePatient = useDeletePatient();

  const filters = {
    search: searchParams.get("search") ?? undefined,
    condition: searchParams.get("condition") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    doctorId: doctor ? undefined : (searchParams.get("doctorId") ?? undefined),
    from: readDate(searchParams, "from"),
    to: readDate(searchParams, "to"),
  };
  // The name is only needed for the chip of a chosen doctor, so nothing is requested
  // until the address holds one. The panel's own dropdown loads the list when opened.
  const { data: doctorOptions } = useDoctorOptions(Boolean(filters.doctorId));
  const chosenDoctor = doctorOptions?.find((option) => option.id === filters.doctorId);
  const statusLabel = filters.status
    ? (STATUS_LABELS[filters.status as PatientStatus] ?? filters.status)
    : "";
  const chips: FilterChip[] = [
    ...(filters.condition
      ? [
          {
            id: "condition",
            label: `Condition: ${filters.condition}`,
            onRemove: () => setParams({ condition: null }),
          },
        ]
      : []),
    ...(filters.status
      ? [
          {
            id: "status",
            label: `Status: ${statusLabel}`,
            onRemove: () => setParams({ status: null }),
          },
        ]
      : []),
    ...(filters.doctorId
      ? [
          {
            id: "doctor",
            label: `Doctor: ${chosenDoctor?.name ?? "Selected doctor"}`,
            onRemove: () => setParams({ doctorId: null }),
          },
        ]
      : []),
    ...(filters.from || filters.to
      ? [
          {
            id: "registered",
            label: `Registered: ${formatRange(filters.from, filters.to)}`,
            onRemove: () => setParams({ from: null, to: null }),
          },
        ]
      : []),
  ];
  const hasActiveFilters = chips.length > 0 || Boolean(filters.search);
  const clearFilters = () =>
    setParams({
      search: null,
      condition: null,
      status: null,
      doctorId: null,
      from: null,
      to: null,
    });
  const page = readPage(searchParams);

  const { data, error, isPlaceholderData, refetch } = usePatients({
    ...filters,
    ...sorting.apiSort,
    doctorId: doctor?.id ?? filters.doctorId,
    page,
    limit: PAGE_SIZE,
  });
  const goToPage = (next: number) => setParams({ page: next });
  useClampPage(isPlaceholderData ? undefined : data?.meta, page, goToPage);

  const actions = (patient: Patient) => (
    <PatientActions
      patient={patient}
      onEdit={() => setForm({ patient })}
      onDelete={setPatientToDelete}
    />
  );

  const columns: Column<Patient>[] = [
    {
      id: "patient",
      header: "Patient",
      width: 12.5,
      sortKey: "name",
      cell: (p) => <PatientName patient={p} hideAge />,
    },
    {
      id: "age",
      header: "Age",
      width: 5,
      sortKey: "age",
      sortLabels: { asc: "Age (youngest first)", desc: "Age (oldest first)" },
      cell: (p) => p.age,
    },
    {
      id: "condition",
      header: "Condition",
      width: 9.5,
      sortKey: "condition",
      cell: (p) => (
        <span className="block truncate" title={p.condition}>
          {p.condition}
        </span>
      ),
    },
    ...(doctor
      ? []
      : [
          {
            id: "doctor",
            header: "Doctor",
            width: 11.5,
            cell: (p: Patient) => (
              <Link
                href={`/doctors/${p.doctor.id}`}
                title={p.doctor.name}
                className="block truncate hover:text-link"
              >
                {p.doctor.name}
              </Link>
            ),
          },
        ]),
    {
      id: "registered",
      header: "Registered",
      width: 8.5,
      sortKey: "createdAt",
      firstSortOrder: "desc",
      sortLabels: { asc: "Registered (oldest first)", desc: "Registered (newest first)" },
      cell: (p) => <span className="whitespace-nowrap">{formatDate(p.createdAt)}</span>,
    },
    {
      id: "status",
      header: "Status",
      width: 9.5,
      sortKey: "status",
      cell: (p) => <StatusBadge status={p.status} />,
    },
    { id: "actions", header: "Actions", width: 7, align: "right", cell: actions },
  ];

  function confirmDelete() {
    if (!patientToDelete) return;
    deletePatient.mutate(patientToDelete.id, {
      onSuccess: () => {
        toast.success(`${patientToDelete.name} was deleted.`);
        setPatientToDelete(null);
      },
      onError: (deleteError) => toast.error(deleteError.message),
    });
  }

  return (
    <>
      {renderHeader(() => setForm({}))}

      <Card className="overflow-hidden">
        <TableToolbar
          hasActiveFilters={hasActiveFilters}
          chips={chips}
          onReset={clearFilters}
          search={
            <SearchInput
              label="Search patients"
              placeholder="Search name or patient ID"
              value={filters.search ?? ""}
              onSearch={(search) => setParams({ search })}
            />
          }
          filters={
            <>
              <ConditionFilter
                value={filters.condition ?? ""}
                onChange={(condition) => setParams({ condition })}
              />
              <FilterField label="Status">
                <Select
                  aria-label="Status"
                  value={filters.status ?? ""}
                  onChange={(event) => setParams({ status: event.target.value })}
                >
                  <option value="">All statuses</option>
                  {PATIENT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </option>
                  ))}
                </Select>
              </FilterField>
              {!doctor && (
                <FilterField label="Doctor">
                  <DoctorFilter
                    value={filters.doctorId ?? ""}
                    onChange={(doctorId) => setParams({ doctorId })}
                  />
                </FilterField>
              )}
              <DateRangeFilter
                layout="stacked"
                legend="Registered"
                from={filters.from}
                to={filters.to}
                onChange={setParams}
              />
            </>
          }
        />

        <DataTable
          caption="Patients"
          columns={columns}
          rows={data?.data}
          getRowId={(patient) => patient.id}
          renderCard={(patient) => (
            <article className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <PatientName patient={patient} />
                {actions(patient)}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <StatusBadge status={patient.status} />
                <span className="font-medium">{patient.condition}</span>
              </div>
              <p className="text-xs text-ink-soft">
                {!doctor && `${patient.doctor.name} · `}
                Registered {formatDate(patient.createdAt)}
              </p>
            </article>
          )}
          isRefreshing={isPlaceholderData}
          sort={sorting.active}
          onSortChange={sorting.change}
          errorMessage={error?.message}
          onRetry={() => refetch()}
          emptyState={
            <EmptyState
              icon={SearchX}
              title="No patients found"
              description={
                hasActiveFilters
                  ? "Try a different search or reset the filters."
                  : "Add a patient to see them here."
              }
            />
          }
        />
        {data && !error && (
          <Pagination meta={data.meta} itemLabel="patients" onPageChange={goToPage} />
        )}
      </Card>

      <PatientFormDrawer
        open={form !== null}
        onOpenChange={(open) => !open && setForm(null)}
        patient={form?.patient}
        doctor={doctor}
      />

      <ConfirmDialog
        open={patientToDelete !== null}
        onOpenChange={(open) => !open && setPatientToDelete(null)}
        title="Delete patient?"
        description={`${patientToDelete?.name}'s record will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete patient"
        isPending={deletePatient.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}

/** Loaded separately, so doctor profiles never request the doctor options here. */
function DoctorFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (doctorId: string) => void;
}) {
  const { data: doctors = [] } = useDoctorOptions();

  return (
    <Select
      aria-label="Doctor"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">All doctors</option>
      {doctors.map((doctor) => (
        <option key={doctor.id} value={doctor.id}>
          {doctor.name}
        </option>
      ))}
    </Select>
  );
}

/** Loads its options when the Filter panel opens, not when the page loads. */
function ConditionFilter({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { conditions } = useFormOptions();
  return (
    <FilterSelect
      label="Condition"
      allLabel="All conditions"
      value={value}
      options={conditions}
      onChange={onChange}
    />
  );
}
