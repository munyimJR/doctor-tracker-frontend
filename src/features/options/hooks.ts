"use client";

import { useQuery } from "@tanstack/react-query";
import { QUERY_ROOTS } from "@/config/query-keys";
import { optionsApi, type FormOptions } from "./api";

const EMPTY: FormOptions = { specializations: [], hospitals: [], conditions: [] };

export function useFormOptions() {
  const { data } = useQuery({
    queryKey: QUERY_ROOTS.options,
    queryFn: ({ signal }) => optionsApi.get(signal),
    select: (response) => response.data,
    staleTime: 5 * 60_000,
  });
  return data ?? EMPTY;
}
