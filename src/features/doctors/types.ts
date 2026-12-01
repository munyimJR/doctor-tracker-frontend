export type Doctor = {
  id: string;
  code: string;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  patientCount: number;
  createdAt: string;
};

export type DoctorOption = Pick<Doctor, "id" | "name" | "specialization">;

export const DOCTOR_SORT_FIELDS = [
  "name",
  "specialization",
  "hospital",
  "createdAt",
] as const;

export type DoctorListParams = {
  sort?: (typeof DOCTOR_SORT_FIELDS)[number];
  order?: "asc" | "desc";
  page: number;
  limit: number;
  search?: string;
  specialization?: string;
  hospital?: string;
  from?: string;
  to?: string;
};
