"use client";

import { useSearchParams } from "next/navigation";
import { useCallback } from "react";

export type ParamUpdates = Record<string, string | number | null | undefined>;

function writeUrl(params: URLSearchParams) {
  const query = params.toString();
  const url = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  // Next.js keeps useSearchParams in sync with the History API, and no server
  // round trip is needed because the list data is fetched on the client.
  window.history.replaceState(null, "", url);
}

/**
 * Keeps search, filters and the page number in the URL, so a filtered view can be
 * refreshed, bookmarked or shared.
 */
export function useUrlParams() {
  const searchParams = useSearchParams();

  const setParams = useCallback((updates: ParamUpdates) => {
    const params = new URLSearchParams(window.location.search);
    // A changed filter starts again from the first page.
    if (!("page" in updates)) params.delete("page");

    for (const [key, value] of Object.entries(updates)) {
      const isFirstPage = key === "page" && Number(value) <= 1;
      if (value === null || value === undefined || value === "" || isFirstPage) {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    }
    writeUrl(params);
  }, []);

  const resetParams = useCallback(() => writeUrl(new URLSearchParams()), []);

  return { searchParams, setParams, resetParams };
}

/** Reads a positive page number from the URL; anything else means page 1. */
export function readPage(searchParams: URLSearchParams) {
  const page = Number(searchParams.get("page"));
  return Number.isInteger(page) && page > 0 ? page : 1;
}

/** Accepts only YYYY-MM-DD, so a hand-edited URL cannot send bad dates. */
export function readDate(searchParams: URLSearchParams, key: string) {
  const value = searchParams.get(key);
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}
