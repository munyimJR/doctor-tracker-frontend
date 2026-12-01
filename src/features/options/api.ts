import { apiRequest } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";

/** Values that fill the filter and form dropdowns. */
export type FormOptions = {
  specializations: string[];
  hospitals: string[];
  conditions: string[];
};

export const optionsApi = {
  get: (signal?: AbortSignal) =>
    apiRequest<ApiResponse<FormOptions>>("/meta/options", { signal }),
};
