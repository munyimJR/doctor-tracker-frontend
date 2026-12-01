"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { QUERY_ROOTS } from "@/config/query-keys";
import { dashboardApi } from "./api";
import type { DashboardParams } from "./types";

export function useDashboardStats(params: DashboardParams) {
  return useQuery({
    queryKey: [...QUERY_ROOTS.dashboard, params],
    queryFn: ({ signal }) => dashboardApi.stats(params, signal),
    select: (response) => response.data,
    placeholderData: keepPreviousData,
  });
}
