"use client";

import { useCallback } from "react";
import { DEFAULT_SORT, readSort, type ActiveSort, type SortOrder } from "@/lib/sorting";

type SetParams = (updates: Record<string, string | null>) => void;

/**
 * Keeps the chosen column and direction in the URL. `apiSort` goes to the API, and is
 * empty for the default order. `active` is what the table headers show.
 */
export function useTableSort<Key extends string>(
  searchParams: URLSearchParams,
  setParams: SetParams,
  allowed: readonly Key[],
) {
  const { sort, order } = readSort(searchParams, allowed);
  const active: ActiveSort = sort && order ? { key: sort, order } : DEFAULT_SORT;

  const change = useCallback(
    (key: string, nextOrder: SortOrder) => {
      const isDefault = key === DEFAULT_SORT.key && nextOrder === DEFAULT_SORT.order;
      // The default order needs no address parameters.
      setParams(
        isDefault ? { sort: null, order: null } : { sort: key, order: nextOrder },
      );
    },
    [setParams],
  );

  return { apiSort: { sort, order }, active, change };
}
