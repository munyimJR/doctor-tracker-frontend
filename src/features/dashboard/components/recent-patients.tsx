import Link from "next/link";
import { PatientName, StatusBadge } from "@/features/patients/components/patient-cells";
import type { Patient } from "@/features/patients/types";
import { formatDate } from "@/lib/format";

export function RecentPatients({ patients }: { patients: Patient[] }) {
  return (
    <ul className="divide-y divide-line">
      {patients.map((patient) => (
        <li
          key={patient.id}
          className="grid gap-2 px-5 py-3.5 sm:grid-cols-2 sm:items-center lg:grid-cols-[1.3fr_1fr_1fr_auto_8.5rem]"
        >
          <PatientName patient={patient} />
          <Link
            href={`/doctors/${patient.doctor.id}`}
            className="truncate text-sm hover:text-primary-600"
          >
            {patient.doctor.name}
          </Link>
          <span className="truncate text-sm">{patient.condition}</span>
          <span className="text-sm text-ink-soft">{formatDate(patient.createdAt)}</span>
          <span className="lg:justify-self-end">
            <StatusBadge status={patient.status} />
          </span>
        </li>
      ))}
    </ul>
  );
}
