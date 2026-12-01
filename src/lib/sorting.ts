export type SortOrder = "asc" | "desc";

export type ActiveSort = { key: string; order: SortOrder };

/** What a list shows when nobody has chosen a column: the newest records first. */
export const DEFAULT_SORT: ActiveSort = { key: "createdAt", order: "desc" };

/**
 * Reads the chosen column from the URL. A column that is not on the allowed list, or a
 * hand-edited direction, is ignored so the API never receives it.
 */
export function readSort<Key extends string>(
  searchParams: URLSearchParams,
  allowed: readonly Key[],
): { sort?: Key; order?: SortOrder } {
  const sort = allowed.find((key) => key === searchParams.get("sort"));
  if (!sort) return {};
  return { sort, order: searchParams.get("order") === "desc" ? "desc" : "asc" };
}

/** The direction a column starts with when it is chosen, and the flip when it is active. */
export function nextOrder(
  key: string,
  active: ActiveSort,
  firstOrder: SortOrder = "asc",
): SortOrder {
  if (key !== active.key) return firstOrder;
  return active.order === "asc" ? "desc" : "asc";
}
