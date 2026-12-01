"use client";

import { useEffect } from "react";
import type { PageMeta } from "@/types/api";
import type { ParamUpdates } from "./use-url-params";

/**
 * Returns the function that changes the page in the address. It also moves back to the
 * last page when the current one no longer exists, for example after deleting the only
 * record on it.
 */
export function usePageNavigation(
  meta: PageMeta | undefined,
  page: number,
  setParams: (updates: ParamUpdates) => void,
) {
  const lastPage = meta?.totalPages;

  useEffect(() => {
    if (lastPage && page > lastPage) setParams({ page: lastPage });
  }, [lastPage, page, setParams]);

  return (next: number) => setParams({ page: next });
}
