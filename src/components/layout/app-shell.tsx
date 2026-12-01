"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "./breadcrumbs";
import { ThemeToggle } from "./theme-toggle";
import { SidebarContent } from "./sidebar-content";

type AppShellProps = {
  /** Signed-in user and sign-out control, shown at the bottom of the menu. */
  account: ReactNode;
  children: ReactNode;
};

/** Fixed sidebar on large screens and a slide-out menu on smaller ones. */
export function AppShell({ account, children }: AppShellProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="min-h-dvh lg:pl-64">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-lg bg-surface px-4 py-2 text-sm font-semibold shadow-overlay focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line bg-surface lg:block">
        <SidebarContent account={account} />
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-6 2xl:px-8">
        <Dialog.Root open={isMenuOpen} onOpenChange={setIsMenuOpen}>
          <Dialog.Trigger asChild>
            <Button
              variant="secondary"
              size="icon"
              className="lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" aria-hidden />
            </Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 animate-fade-in bg-black/50" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] animate-slide-in-left bg-surface shadow-overlay"
            >
              <Dialog.Title className="sr-only">Menu</Dialog.Title>
              <SidebarContent account={account} onNavigate={() => setIsMenuOpen(false)} />
              <Dialog.Close asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-3.5 right-2"
                  aria-label="Close menu"
                >
                  <X className="size-5" aria-hidden />
                </Button>
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        <Breadcrumbs />
        <ThemeToggle className="ml-auto" />
      </header>

      <main id="main-content" className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 2xl:p-8">
        {children}
      </main>
    </div>
  );
}
