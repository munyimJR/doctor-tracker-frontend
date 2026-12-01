import { apiRequest } from "@/lib/api-client";
import type { ApiResponse, Paginated } from "@/types/api";
import type { PatientInput } from "./schema";
import type { Patient, PatientListParams } from "./types";

const doctorPatientsPath = (doctorId: string) =>
  `/doctors/${encodeURIComponent(doctorId)}/patients`;
const patientPath = (id: string) => `/patients/${encodeURIComponent(id)}`;

export const patientsApi = {
  /** All patients, or one doctor's patients when `doctorId` is given. */
  list: ({ doctorId, ...params }: PatientListParams, signal?: AbortSignal) =>
    apiRequest<Paginated<Patient>>(
      doctorId ? doctorPatientsPath(doctorId) : "/patients",
      { params, signal },
    ),
  create: ({ doctorId, ...body }: PatientInput) =>
    apiRequest<ApiResponse<Patient>>(doctorPatientsPath(doctorId), {
      method: "POST",
      body,
    }),
  update: ({ id, ...body }: PatientInput & { id: string }) =>
    apiRequest<ApiResponse<Patient>>(patientPath(id), { method: "PATCH", body }),
  remove: (id: string) => apiRequest<void>(patientPath(id), { method: "DELETE" }),
};
