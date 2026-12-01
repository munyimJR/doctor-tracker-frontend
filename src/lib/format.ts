const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const numberFormatter = new Intl.NumberFormat("en-US");

export function formatDate(value: string | Date) {
  return dateFormatter.format(new Date(value));
}

export function formatNumber(value: number) {
  return numberFormatter.format(value);
}

/** "1 patient", "2 patients" */
export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}

/** Initials for avatars. Titles such as "Dr." are ignored. */
export function getInitials(name: string) {
  const parts = name
    .replace(/^(dr|prof)\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** Formats a local date as YYYY-MM-DD, the format the API expects. */
export function toDateParam(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** A date range from the address bar, such as "01 Jan 2026 – 31 Jan 2026". */
export function formatRange(from?: string, to?: string) {
  const show = (value: string) => formatDate(`${value}T00:00:00`);
  if (from && to) return `${show(from)} – ${show(to)}`;
  if (from) return `from ${show(from)}`;
  return to ? `until ${show(to)}` : "";
}
