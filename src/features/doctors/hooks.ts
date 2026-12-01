"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { QUERY_ROOTS } from "@/config/query-keys";
import { doctorsApi } from "./api";
import type { DoctorListParams } from "./types";

export const doctorKeys = {
  list: (params: DoctorListParams) => [...QUERY_ROOTS.doctors, "list", params] as const,
  detail: (id: string) => [...QUERY_ROOTS.doctors, "detail", id] as const,
  options: [...QUERY_ROOTS.doctors, "options"] as const,
};

export function useDoctors(params: DoctorListParams) {
  return useQuery({
    queryKey: doctorKeys.list(params),
    queryFn: ({ signal }) => doctorsApi.list(params, signal),
    // Keeps the current rows on screen while the next page or filter loads.
    placeholderData: keepPreviousData,
  });
}

export function useDoctor(id: string) {
  return useQuery({
    queryKey: doctorKeys.detail(id),
    queryFn: ({ signal }) => doctorsApi.get(id, signal),
    select: (response) => response.data,
  });
}

/** `enabled` is false where the options are not needed, so no request is sent. */
export function useDoctorOptions(enabled = true) {
  return useQuery({
    enabled,
    queryKey: doctorKeys.options,
    queryFn: ({ signal }) => doctorsApi.options(signal),
    select: (response) => response.data,
    staleTime: 5 * 60_000,
  });
}

export function useCreateDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: doctorsApi.create,
    onSuccess: () => {
      const { doctors, dashboard, options } = QUERY_ROOTS;
      for (const queryKey of [doctors, dashboard, options]) {
        queryClient.invalidateQueries({ queryKey });
      }
    },
  });
}
