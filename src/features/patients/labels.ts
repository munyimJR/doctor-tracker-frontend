import type { BadgeTone } from "@/components/ui/badge";
import type { Gender, PatientStatus } from "./types";

export const GENDER_LABELS: Record<Gender, string> = {
  female: "Female",
  male: "Male",
  other: "Other",
};

export const STATUS_LABELS: Record<PatientStatus, string> = {
  under_treatment: "Under treatment",
  stable: "Stable",
  follow_up: "Follow-up",
};

export const STATUS_TONES: Record<PatientStatus, BadgeTone> = {
  under_treatment: "info",
  stable: "success",
  follow_up: "warning",
};
