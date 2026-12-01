"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";

type DrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  children: ReactNode;
};

/** Side panel for forms. The list stays visible behind it on large screens. */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  children,
}: DrawerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 animate-fade-in bg-black/50" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md animate-slide-in-right flex-col bg-surface shadow-overlay">
          <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
            <div>
              <Dialog.Title className="font-display text-xl font-bold">
                {title}
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-ink-soft">
                {description}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close panel">
                <X className="size-5" aria-hidden />
              </Button>
            </Dialog.Close>
          </header>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function DrawerBody({ children }: { children: ReactNode }) {
  return <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>;
}

type DrawerActionsProps = {
  onCancel: () => void;
  submitLabel: string;
  isPending: boolean;
};

/** The footer of a form drawer: Cancel, and the button that submits the form. */
export function DrawerActions({ onCancel, submitLabel, isPending }: DrawerActionsProps) {
  return (
    <footer className="flex justify-end gap-3 border-t border-line px-6 py-4">
      <Button variant="secondary" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" isLoading={isPending}>
        {submitLabel}
      </Button>
    </footer>
  );
}
