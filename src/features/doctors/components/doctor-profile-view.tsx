"use client";

import { ArrowLeft, Plus, UserRoundX } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { PatientDirectory } from "@/features/patients/components/patient-directory";
import { ApiError } from "@/lib/api-client";
import { formatDate, pluralize } from "@/lib/format";
import { useDoctor } from "../hooks";
import type { Doctor } from "../types";

export function DoctorProfileView({ doctorId }: { doctorId: string }) {
  const { data: doctor, error, refetch } = useDoctor(doctorId);

  return (
    <>
      <Link
        href="/doctors"
        className="inline-flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700"
      >
        <ArrowLeft className="size-4" aria-hidden />
        Back to doctors
      </Link>

      {error ? (
        <Card>
          {error instanceof ApiError && error.status === 404 ? (
            <EmptyState
              icon={UserRoundX}
              title="Doctor not found"
              description="This profile does not exist or was removed."
              action={
                <Link href="/doctors" className={buttonClasses()}>
                  View all doctors
                </Link>
              }
            />
          ) : (
            <ErrorState message={error.message} onRetry={() => refetch()} />
          )}
        </Card>
      ) : !doctor ? (
        <div role="status">
          <span className="sr-only">Loading doctor profile</span>
          <Skeleton className="h-44 rounded-xl" />
        </div>
      ) : (
        <>
          <ProfileCard doctor={doctor} />
          <PatientDirectory
            doctor={{ id: doctor.id, name: doctor.name }}
            renderHeader={(openCreateForm) => (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">Assigned patients</h2>
                  <p className="text-sm text-ink-soft">
                    {pluralize(doctor.patientCount, "patient")} under this doctor’s care
                  </p>
                </div>
                <Button onClick={openCreateForm}>
                  <Plus className="size-4" aria-hidden />
                  Add patient
                </Button>
              </div>
            )}
          />
        </>
      )}
    </>
  );
}

function ProfileCard({ doctor }: { doctor: Doctor }) {
  return (
    <Card className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <div className="flex items-center gap-4">
        <Avatar name={doctor.name} className="size-16 text-lg" />
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">{doctor.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Badge tone="primary">{doctor.specialization}</Badge>
            <span className="text-xs text-ink-soft">{doctor.code}</span>
          </div>
        </div>
      </div>

      <dl className="grid gap-4 border-line sm:grid-cols-2 lg:border-l lg:pl-6">
        <Detail label="Hospital">{doctor.hospital}</Detail>
        <Detail label="Phone">
          <a href={`tel:${doctor.phone}`} className="hover:text-primary-600">
            {doctor.phone}
          </a>
        </Detail>
        <Detail label="Email">
          <a href={`mailto:${doctor.email}`} className="hover:text-primary-600">
            {doctor.email}
          </a>
        </Detail>
        <Detail label="Added to practice">{formatDate(doctor.createdAt)}</Detail>
      </dl>
    </Card>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold text-ink-soft">{label}</dt>
      <dd className="mt-1 text-sm font-medium break-words">{children}</dd>
    </div>
  );
}
