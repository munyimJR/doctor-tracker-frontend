import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { pluralize } from "@/lib/format";
import type { TopDoctor } from "../types";

/** Patients per doctor: the five largest caseloads, compared with the largest. */
export function TopDoctors({ doctors }: { doctors: TopDoctor[] }) {
  const largest = Math.max(1, ...doctors.map((doctor) => doctor.patientCount));

  return (
    <ol className="space-y-4">
      {doctors.map((doctor) => (
        <li key={doctor.id} className="flex items-center gap-3">
          <Avatar name={doctor.name} />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <Link
                href={`/doctors/${doctor.id}`}
                className="min-w-0 truncate font-semibold hover:text-link"
              >
                {doctor.name}
              </Link>
              <span className="font-semibold whitespace-nowrap">
                {pluralize(doctor.patientCount, "patient")}
              </span>
            </div>
            <p className="text-xs text-ink-soft">{doctor.specialization}</p>
            <div className="mt-1.5 h-1.5 rounded-full bg-muted" aria-hidden>
              <div
                className="h-full rounded-full bg-(--chart-1)"
                style={{ width: `${(doctor.patientCount / largest) * 100}%` }}
              />
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
