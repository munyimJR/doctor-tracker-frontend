import type { Metadata } from "next";
import { DoctorProfileView } from "@/features/doctors/components/doctor-profile-view";

export const metadata: Metadata = { title: "Doctor profile" };

export default async function DoctorProfilePage({
  params,
}: PageProps<"/doctors/[doctorId]">) {
  const { doctorId } = await params;

  return <DoctorProfileView key={doctorId} doctorId={doctorId} />;
}
