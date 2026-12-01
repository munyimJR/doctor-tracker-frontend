"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { QUERY_ROOTS } from "@/config/query-keys";
import { patientsApi } from "./api";
import type { PatientListParams } from "./types";

export const patientKeys = {
  list: (params: PatientListParams) => [...QUERY_ROOTS.patients, "list", params] as const,
};

export function usePatients(params: PatientListParams) {
  return useQuery({
    queryKey: patientKeys.list(params),
    queryFn: ({ signal }) => patientsApi.list(params, signal),
    placeholderData: keepPreviousData,
  });
}

/**
 * A patient change also affects doctors' patient counts, the dashboard and the
 * list of conditions. Returning the promise keeps the form or dialog in its
 * loading state until the visible lists are up to date.
 */
function usePatientMutation<TInput, TResult>(
  mutationFn: (input: TInput) => Promise<TResult>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all(
        Object.values(QUERY_ROOTS).map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
}

export const useCreatePatient = () => usePatientMutation(patientsApi.create);
export const useUpdatePatient = () => usePatientMutation(patientsApi.update);
export const useDeletePatient = () => usePatientMutation(patientsApi.remove);
