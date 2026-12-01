import type { ReactNode } from "react";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { cn } from "@/lib/cn";

export type Column<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  align?: "right";
};

type DataTableProps<T> = {
  caption: string;
  columns: Column<T>[];
  rows: T[] | undefined;
  getRowId: (row: T) => string;
  /** How a row looks on small screens, where a wide table does not fit. */
  renderCard: (row: T) => ReactNode;
  emptyState: ReactNode;
  errorMessage?: string;
  onRetry?: () => void;
  /** True while newer data is loading and the previous rows are still shown. */
  isRefreshing?: boolean;
  skeletonRows?: number;
};

/** Table with built-in loading, error, empty and mobile states. */
export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowId,
  renderCard,
  emptyState,
  errorMessage,
  onRetry,
  isRefreshing = false,
  skeletonRows = 6,
}: DataTableProps<T>) {
  if (errorMessage) return <ErrorState message={errorMessage} onRetry={onRetry} />;

  if (!rows) {
    return (
      <div role="status" className="space-y-3 p-5">
        <span className="sr-only">Loading {caption}</span>
        {Array.from({ length: skeletonRows }, (_, index) => (
          <Skeleton key={index} className="h-12" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) return emptyState;

  return (
    <div
      aria-busy={isRefreshing}
      className={cn("transition-opacity", isRefreshing && "opacity-60")}
    >
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-y border-line bg-canvas">
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  className={cn(
                    "px-5 py-3 text-xs font-semibold tracking-wide text-ink-soft uppercase",
                    column.align === "right" && "text-right",
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={getRowId(row)} className="transition-colors hover:bg-canvas">
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={cn(
                      "px-5 py-3.5 align-middle",
                      column.align === "right" && "text-right",
                    )}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul
        aria-label={caption}
        className="divide-y divide-line border-t border-line lg:hidden"
      >
        {rows.map((row) => (
          <li key={getRowId(row)} className="p-4">
            {renderCard(row)}
          </li>
        ))}
      </ul>
    </div>
  );
}
