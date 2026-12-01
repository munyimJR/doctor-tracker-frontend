"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown } from "lucide-react";
import { Fragment } from "react";
import type { SortOrder } from "@/lib/sorting";

export type SortChoice = {
  key: string;
  order: SortOrder;
  label: string;
};

type SortMenuProps = {
  choices: SortChoice[];
  value: { key: string; order: SortOrder };
  onChange: (key: string, order: SortOrder) => void;
};

const toValue = (key: string, order: SortOrder) => `${key}:${order}`;

/**
 * The "Sort by" menu used where the table turns into cards. The list is as wide as its
 * button, stays inside the screen, and scrolls when the screen is short, which the
 * browser's own select list does not do reliably on every device.
 */
export function SortMenu({ choices, value, onChange }: SortMenuProps) {
  const current = choices.find(
    (choice) => choice.key === value.key && choice.order === value.order,
  );

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`Sort by, now ${current?.label ?? "default"}`}
        className="flex h-10 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 text-left text-sm text-ink transition-colors hover:border-line-strong focus-visible:border-primary-500 focus-visible:ring-3 focus-visible:ring-tint focus-visible:outline-none data-[state=open]:border-primary-500 data-[state=open]:ring-3 data-[state=open]:ring-tint"
      >
        <span className="truncate">{current?.label ?? "Choose an order"}</span>
        <ChevronDown className="size-4 shrink-0 text-ink-soft" aria-hidden />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          className="z-40 max-h-(--radix-dropdown-menu-content-available-height) w-(--radix-dropdown-menu-trigger-width) max-w-[calc(100vw-1.5rem)] min-w-56 overflow-y-auto rounded-xl border border-line bg-surface p-1 shadow-md"
        >
          <DropdownMenu.RadioGroup
            value={toValue(value.key, value.order)}
            onValueChange={(next) => {
              const [key, order] = next.split(":");
              onChange(key, order === "desc" ? "desc" : "asc");
            }}
          >
            {choices.map((choice, index) => (
              <Fragment key={toValue(choice.key, choice.order)}>
                {/* A thin line between columns, so each pair of directions reads as a group. */}
                {index > 0 && choice.order === "asc" && (
                  <DropdownMenu.Separator className="mx-2 my-1 h-px bg-line" />
                )}
                <DropdownMenu.RadioItem
                  value={toValue(choice.key, choice.order)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm outline-none data-highlighted:bg-muted data-[state=checked]:font-semibold data-[state=checked]:text-tint-ink"
                >
                  <span className="min-w-0 truncate">{choice.label}</span>
                  <DropdownMenu.ItemIndicator>
                    <Check className="size-4 shrink-0 text-primary-500" aria-hidden />
                  </DropdownMenu.ItemIndicator>
                </DropdownMenu.RadioItem>
              </Fragment>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
