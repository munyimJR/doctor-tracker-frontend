"use client";

import * as Popover from "@radix-ui/react-popover";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export type FilterChip = {
  id: string;
  /** For example "Status: Stable". */
  label: string;
  onRemove: () => void;
};

type TableToolbarProps = {
  /** The search box. It stays in view, because it is used the most. */
  search: ReactNode;
  /** The filter fields inside the panel. Wrap each one in `FilterField`. */
  filters: ReactNode;
  /** One chip for each filter in use, so it can be seen and removed without the panel. */
  chips: FilterChip[];
  /** True when the search or any filter is in use. */
  hasActiveFilters: boolean;
  onReset: () => void;
};

/** Search box, a Filter button that opens a panel, and the filters in use as chips. */
export function TableToolbar({
  search,
  filters,
  chips,
  hasActiveFilters,
  onReset,
}: TableToolbarProps) {
  return (
    // One row, so a filter chip appearing does not push the table down. On narrow
    // screens the chips wrap onto their own line.
    <div role="search" className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
      <div className="min-w-0 flex-1 basis-60 sm:max-w-sm sm:flex-none sm:basis-80">
        {search}
      </div>
      <FilterPanel
        chipCount={chips.length}
        hasActiveFilters={hasActiveFilters}
        onReset={onReset}
      >
        {filters}
      </FilterPanel>

      {chips.length > 0 && (
        <ul aria-label="Filters in use" className="contents">
          {chips.map((chip) => (
            <li
              key={chip.id}
              className="inline-flex max-w-full items-center gap-0.5 rounded-full bg-tint py-0.5 pr-0.5 pl-3 text-xs font-semibold text-tint-ink"
            >
              {chip.label}
              <button
                type="button"
                onClick={chip.onRemove}
                aria-label={`Remove filter ${chip.label}`}
                className="shrink-0 rounded-full p-1.5 transition-colors hover:bg-primary-500/20"
              >
                <X className="size-3" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw className="size-3.5" aria-hidden />
          Reset all
        </Button>
      )}
    </div>
  );
}

type FilterPanelProps = {
  chipCount: number;
  hasActiveFilters: boolean;
  onReset: () => void;
  children: ReactNode;
};

function FilterPanel({
  chipCount,
  hasActiveFilters,
  onReset,
  children,
}: FilterPanelProps) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button variant="secondary">
          <SlidersHorizontal className="size-4" aria-hidden />
          Filter
          {chipCount > 0 && (
            <span
              className="grid min-w-5 place-items-center rounded-full bg-primary-500 px-1.5 text-xs leading-5 text-white"
              aria-label={`${chipCount} in use`}
            >
              {chipCount}
            </span>
          )}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={8}
          collisionPadding={16}
          className="z-30 max-h-(--radix-popover-content-available-height) w-[min(calc(100vw-2rem),23rem)] overflow-y-auto rounded-xl border border-line bg-surface shadow-md"
        >
          <div className="space-y-4 p-4">
            <p className="text-sm font-bold">Filter the list</p>
            {children}
          </div>
          <div className="sticky bottom-0 flex items-center justify-between gap-2 border-t border-line bg-surface p-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              disabled={!hasActiveFilters}
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Reset all
            </Button>
            <Popover.Close asChild>
              <Button size="sm">Done</Button>
            </Popover.Close>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/**
 * A visible label above a filter field in the panel. The field carries its own
 * accessible name, so the visible text is hidden from screen readers to avoid
 * reading it twice.
 */
export function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p aria-hidden className="text-xs font-semibold text-ink-soft">
        {label}
      </p>
      {children}
    </div>
  );
}
