import { apiRequest } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api";
import type { DashboardParams, DashboardStats } from "./types";

export const dashboardApi = {
  /** One request returns every aggregate, computed by the database. */
  stats: (params: DashboardParams, signal?: AbortSignal) =>
    apiRequest<ApiResponse<DashboardStats>>("/dashboard/stats", { params, signal }),
};
