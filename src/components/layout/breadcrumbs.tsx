"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActivePath, NAVIGATION } from "@/config/navigation";

export function Breadcrumbs() {
  const pathname = usePathname();
  const section = NAVIGATION.find((item) => isActivePath(pathname, item.href));
  if (!section) return null;

  const isDetailPage = pathname !== section.href;

  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-2 text-sm">
        <li className="hidden text-ink-soft sm:block">Workspace</li>
        <li className="hidden text-ink-soft sm:block" aria-hidden>
          /
        </li>
        <li>
          {isDetailPage ? (
            <Link href={section.href} className="text-ink-soft hover:text-ink">
              {section.label}
            </Link>
          ) : (
            <span aria-current="page" className="font-semibold">
              {section.label}
            </span>
          )}
        </li>
        {isDetailPage && (
          <>
            <li className="text-ink-soft" aria-hidden>
              /
            </li>
            <li aria-current="page" className="font-semibold">
              Profile
            </li>
          </>
        )}
      </ol>
    </nav>
  );
}
