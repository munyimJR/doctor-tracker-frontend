"use client";

import type { FilterChip } from "@/components/shared/table-toolbar";
import type { ParamUpdates } from "./use-url-params";

/**
 * One filter: its label, its current text (nothing or an empty text means it is not in
 * use), and the address parameters it owns, which are removed with it.
 * For example: ["Status", "Stable", "status"], or ["Added", "1 Jan – 5 Jan", "from", "to"].
 */
export type FilterSpec = [
  label: string,
  value: string | undefined,
  ...parameters: string[],
];

const toEmpty = (keys: string[]): ParamUpdates =>
  Object.fromEntries(keys.map((key) => [key, null]));

/**
 * Turns the filters in use into removable chips, and tells the list when anything,
 * including the search, can be reset. Both list screens build their chips this way.
 */
export function useFilterChips(
  specs: FilterSpec[],
  search: string | undefined,
  setParams: (updates: ParamUpdates) => void,
) {
  const chips: FilterChip[] = specs
    .filter(([, value]) => value)
    .map(([label, value, ...parameters]) => ({
      id: parameters.join("-"),
      label: `${label}: ${value}`,
      onRemove: () => setParams(toEmpty(parameters)),
    }));

  return {
    chips,
    hasActiveFilters: chips.length > 0 || Boolean(search),
    clearAll: () =>
      setParams(
        toEmpty(["search", ...specs.flatMap(([, , ...parameters]) => parameters)]),
      ),
  };
}
