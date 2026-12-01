"use client";

import { useEffect } from "react";
import type { PageMeta } from "@/types/api";

/**
 * Moves back to the last page when the current one no longer exists, for example
 * after deleting the only record on it.
 */
export function useClampPage(
  meta: PageMeta | undefined,
  page: number,
  onPageChange: (page: number) => void,
) {
  const lastPage = meta?.totalPages;

  useEffect(() => {
    if (lastPage && page > lastPage) onPageChange(lastPage);
  }, [lastPage, page, onPageChange]);
}
