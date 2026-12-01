import { RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

type FilterBarProps = {
  children: ReactNode;
  hasActiveFilters: boolean;
  onReset: () => void;
};

/** Search and filter controls above a list. They wrap to fit the screen width. */
export function FilterBar({ children, hasActiveFilters, onReset }: FilterBarProps) {
  return (
    <div role="search" className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
      {children}
      {hasActiveFilters && (
        <Button variant="ghost" onClick={onReset}>
          <RotateCcw className="size-4" aria-hidden />
          Reset
        </Button>
      )}
    </div>
  );
}
