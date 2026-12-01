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

export type DoctorListParams = {
  page: number;
  limit: number;
  search?: string;
  specialization?: string;
  hospital?: string;
  from?: string;
  to?: string;
};
