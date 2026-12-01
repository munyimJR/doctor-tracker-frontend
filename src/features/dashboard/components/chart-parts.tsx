/** Pieces shared by the charts, so axes, tooltips and tables look the same. */

export const AXIS_PROPS = {
  tickLine: false,
  axisLine: false,
  tick: { fill: "var(--color-ink-soft)", fontSize: 12 },
} as const;

export function TooltipCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 shadow-overlay">
      <p className="text-sm font-bold">{value}</p>
      <p className="text-xs text-ink-soft">{title}</p>
    </div>
  );
}

/** The chart's numbers as a table, for screen readers. */
export function ScreenReaderTable({
  caption,
  rows,
}: {
  caption: string;
  rows: { label: string; value: number }[];
}) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label}>
            <th scope="row">{row.label}</th>
            <td>{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
