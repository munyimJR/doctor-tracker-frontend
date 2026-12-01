import { Pencil, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GENDER_LABELS, STATUS_LABELS, STATUS_TONES } from "../labels";
import type { Patient, PatientStatus } from "../types";

type PatientNameProps = {
  patient: Patient;
  /** The table has an Age column of its own, so it leaves the age out here. */
  hideAge?: boolean;
};

export function PatientName({ patient, hideAge = false }: PatientNameProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={patient.name} />
      <div className="min-w-0">
        <p className="truncate font-semibold">{patient.name}</p>
        <p className="text-xs whitespace-nowrap text-ink-soft">
          {patient.code} · {hideAge ? "" : `${patient.age} yrs · `}
          {GENDER_LABELS[patient.gender]}
        </p>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: PatientStatus }) {
  return <Badge tone={STATUS_TONES[status]}>{STATUS_LABELS[status]}</Badge>;
}

type PatientActionsProps = {
  patient: Patient;
  onEdit: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
};

export function PatientActions({ patient, onEdit, onDelete }: PatientActionsProps) {
  return (
    <div className="flex justify-end gap-2">
      <Button
        variant="secondary"
        size="icon"
        aria-label={`Edit ${patient.name}`}
        title="Edit"
        onClick={() => onEdit(patient)}
      >
        <Pencil className="size-4" aria-hidden />
      </Button>
      <Button
        variant="secondary"
        size="icon"
        className="text-danger hover:bg-danger-soft"
        aria-label={`Delete ${patient.name}`}
        title="Delete"
        onClick={() => onDelete(patient)}
      >
        <Trash2 className="size-4" aria-hidden />
      </Button>
    </div>
  );
}
