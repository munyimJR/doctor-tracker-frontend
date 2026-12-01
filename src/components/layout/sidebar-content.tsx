"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isActivePath, NAVIGATION } from "@/config/navigation";
import { cn } from "@/lib/cn";
import { Brand } from "./brand";

type SidebarContentProps = {
  account: ReactNode;
  onNavigate?: () => void;
};

export function SidebarContent({ account, onNavigate }: SidebarContentProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link href="/dashboard" onClick={onNavigate} className="rounded-lg">
          <Brand />
        </Link>
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-xs font-semibold tracking-wider text-ink-soft uppercase">
          Workspace
        </p>
        <ul className="space-y-1">
          {NAVIGATION.map(({ label, href, icon: Icon }) => {
            const isActive = isActivePath(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-primary-500 text-white"
                      : "text-ink-soft hover:bg-muted hover:text-ink",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-line p-3">{account}</div>
    </div>
  );
}
