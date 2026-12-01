import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatNumber } from "@/lib/format";
import type { PageMeta } from "@/types/api";

type PaginationProps = {
  meta: PageMeta;
  itemLabel: string;
  onPageChange: (page: number) => void;
};

/** First, last and the pages around the current one, with gaps in between. */
function getPageItems(page: number, totalPages: number) {
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((item) => item >= 1 && item <= totalPages)
    .sort((a, b) => a - b);

  return pages.flatMap((item, index) => {
    const previous = pages[index - 1];
    return previous && item - previous > 1 ? [`gap-${item}`, item] : [item];
  });
}

export function Pagination({ meta, itemLabel, onPageChange }: PaginationProps) {
  const { page, limit, total, totalPages } = meta;
  if (total === 0) return null;

  const first = (page - 1) * limit + 1;
  const last = Math.min(page * limit, total);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-5 py-4 sm:flex-row">
      <p className="text-sm text-ink-soft" aria-live="polite">
        {first <= last ? `Showing ${first}–${last} of ` : "No results on this page of "}
        {formatNumber(total)} {itemLabel}
      </p>
      <nav aria-label="Pagination" className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.min(page - 1, totalPages))}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </Button>
        {getPageItems(page, totalPages).map((item) =>
          typeof item === "number" ? (
            <Button
              key={item}
              variant="ghost"
              size="icon"
              aria-label={`Page ${item}`}
              aria-current={item === page ? "page" : undefined}
              className={cn(
                item === page &&
                  "bg-primary-500 text-white hover:bg-primary-600 hover:text-white",
              )}
              onClick={() => onPageChange(item)}
            >
              {item}
            </Button>
          ) : (
            <span key={item} className="px-1 text-ink-soft" aria-hidden>
              …
            </span>
          ),
        )}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </nav>
    </div>
  );
}
