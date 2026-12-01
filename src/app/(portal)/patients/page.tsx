import type { Metadata } from "next";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/shared/list-skeleton";
import { PatientsView } from "@/features/patients/components/patients-view";

export const metadata: Metadata = { title: "Patients" };

export default function PatientsPage() {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <PatientsView />
    </Suspense>
  );
}
