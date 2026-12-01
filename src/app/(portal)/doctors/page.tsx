import type { Metadata } from "next";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/shared/list-skeleton";
import { DoctorsView } from "@/features/doctors/components/doctors-view";

export const metadata: Metadata = { title: "Doctors" };

export default function DoctorsPage() {
  // The view reads filters from the URL, which requires a Suspense boundary.
  return (
    <Suspense fallback={<ListSkeleton />}>
      <DoctorsView />
    </Suspense>
  );
}
