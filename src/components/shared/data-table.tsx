import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { useId, type ReactNode } from "react";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { Select } from "@/components/ui/form-controls";
import { cn } from "@/lib/cn";
import { nextOrder, type ActiveSort, type SortOrder } from "@/lib/sorting";

/** The least width, in rem, of the column that has no fixed width. */
const FLEXIBLE_COLUMN_MIN_REM = 12;

export type Column<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  align?: "right";
  /**
   * Fixed width in rem. Every column but one should have one, so column positions do
   * not move when the rows change. The column without a width takes the space left.
   */
  width?: number;
  /** The name the API sorts by. Columns without one cannot be sorted. */
  sortKey?: string;
  /** The direction used the first time the column is chosen. */
  firstSortOrder?: SortOrder;
  /** How the two directions read in the sort menu on small screens. */
  sortLabels?: { asc: string; desc: string };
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
  /** The column the rows are ordered by. Needed, with `onSortChange`, for sorting. */
  sort?: ActiveSort;
  onSortChange?: (key: string, order: SortOrder) => void;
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
  sort,
  onSortChange,
}: DataTableProps<T>) {
  const sortMenuId = useId();
  const sortableColumns = columns.filter((column) => column.sortKey);
  const canSort = Boolean(sort && onSortChange && sortableColumns.length > 0);
  const tableMinWidth =
    columns.reduce((total, column) => total + (column.width ?? 0), 0) +
    FLEXIBLE_COLUMN_MIN_REM;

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
        {/* Fixed layout: widths come from the headings, not from the rows' content,
            so sorting or filtering never makes the columns jump. */}
        <table
          className="w-full table-fixed text-left text-sm"
          style={{ minWidth: `${tableMinWidth}rem` }}
        >
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-y border-line bg-canvas">
              {columns.map((column) => {
                const { sortKey } = column;
                const isActive = canSort && sortKey === sort?.key;
                return (
                  <th
                    key={column.id}
                    scope="col"
                    style={column.width ? { width: `${column.width}rem` } : undefined}
                    aria-sort={
                      sortKey && canSort
                        ? isActive
                          ? sort?.order === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                        : undefined
                    }
                    className={cn(
                      "px-5 py-3 text-xs font-semibold tracking-wide text-ink-soft uppercase",
                      column.align === "right" && "text-right",
                    )}
                  >
                    {sortKey && canSort && sort && onSortChange ? (
                      <button
                        type="button"
                        onClick={() =>
                          onSortChange(
                            sortKey,
                            nextOrder(sortKey, sort, column.firstSortOrder),
                          )
                        }
                        className={cn(
                          "-mx-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1 tracking-wide uppercase transition-colors hover:bg-muted hover:text-ink",
                          isActive && "text-ink",
                        )}
                      >
                        {column.header}
                        {isActive ? (
                          sort.order === "asc" ? (
                            <ArrowUp className="size-3.5" aria-hidden />
                          ) : (
                            <ArrowDown className="size-3.5" aria-hidden />
                          )
                        ) : (
                          <ChevronsUpDown className="size-3.5 opacity-50" aria-hidden />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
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

      {canSort && sort && onSortChange && (
        <div className="flex items-center gap-3 border-t border-line px-4 py-3 lg:hidden">
          <label htmlFor={sortMenuId} className="text-sm font-semibold whitespace-nowrap">
            Sort by
          </label>
          <Select
            id={sortMenuId}
            className="min-w-0 flex-1"
            value={`${sort.key}:${sort.order}`}
            onChange={(event) => {
              const [key, order] = event.target.value.split(":");
              onSortChange(key, order === "desc" ? "desc" : "asc");
            }}
          >
            {sortableColumns.flatMap((column) =>
              (["asc", "desc"] as const).map((order) => (
                <option
                  key={`${column.sortKey}:${order}`}
                  value={`${column.sortKey}:${order}`}
                >
                  {column.sortLabels?.[order] ??
                    `${column.header} (${order === "asc" ? "A–Z" : "Z–A"})`}
                </option>
              )),
            )}
          </Select>
        </div>
      )}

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
