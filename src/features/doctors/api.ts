import { apiRequest } from "@/lib/api-client";
import type { ApiResponse, Paginated } from "@/types/api";
import type { DoctorInput } from "./schema";
import type { Doctor, DoctorListParams, DoctorOption } from "./types";

export const doctorsApi = {
  list: (params: DoctorListParams, signal?: AbortSignal) =>
    apiRequest<Paginated<Doctor>>("/doctors", { params, signal }),
  get: (id: string, signal?: AbortSignal) =>
    apiRequest<ApiResponse<Doctor>>(`/doctors/${encodeURIComponent(id)}`, { signal }),
  options: (signal?: AbortSignal) =>
    apiRequest<ApiResponse<DoctorOption[]>>("/doctors/options", { signal }),
  create: (body: DoctorInput) =>
    apiRequest<ApiResponse<Doctor>>("/doctors", { method: "POST", body }),
};
