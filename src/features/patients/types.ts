export const GENDERS = ["female", "male", "other"] as const;
export const PATIENT_STATUSES = ["under_treatment", "stable", "follow_up"] as const;

export type Gender = (typeof GENDERS)[number];
export type PatientStatus = (typeof PATIENT_STATUSES)[number];

export type Patient = {
  id: string;
  code: string;
  name: string;
  age: number;
  gender: Gender;
  phone: string;
  condition: string;
  status: PatientStatus;
  doctor: { id: string; name: string };
  createdAt: string;
};

export const PATIENT_SORT_FIELDS = [
  "name",
  "age",
  "condition",
  "status",
  "createdAt",
] as const;

export type PatientListParams = {
  sort?: (typeof PATIENT_SORT_FIELDS)[number];
  order?: "asc" | "desc";
  page: number;
  limit: number;
  search?: string;
  condition?: string;
  status?: string;
  doctorId?: string;
  from?: string;
  to?: string;
};
