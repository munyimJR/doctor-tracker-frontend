import { Pencil, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { GENDER_LABELS, STATUS_LABELS, STATUS_TONES } from "../labels";
import type { Patient, PatientStatus } from "../types";

type PatientNameProps = {
  patient: Patient;
  /**
   * Used in the table, which has an Age column of its own and keeps every row to one
   * line. Without it (a card on a phone), long text wraps instead of being cut.
   */
  hideAge?: boolean;
};

export function PatientName({ patient, hideAge = false }: PatientNameProps) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={patient.name} />
      <div className="min-w-0">
        <p className={cn("font-semibold", hideAge ? "truncate" : "break-words")}>
          {patient.name}
        </p>
        <p className={cn("text-xs text-ink-soft", hideAge && "truncate")}>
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
