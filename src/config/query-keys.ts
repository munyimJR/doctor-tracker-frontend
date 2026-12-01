/** Root cache keys. Mutations invalidate these, so related screens stay in sync. */
export const QUERY_ROOTS = {
  doctors: ["doctors"],
  patients: ["patients"],
  dashboard: ["dashboard"],
  options: ["options"],
} as const;
