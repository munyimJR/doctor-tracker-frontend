"use client";

import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/cn";
import { setTheme, useTheme } from "@/lib/theme";

/** A switch between the light and dark theme. The choice is remembered. */
export function ThemeToggle({ className }: { className?: string }) {
  const isDark = useTheme() === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "relative inline-flex h-9 w-[4.25rem] shrink-0 items-center rounded-full border border-line bg-muted transition-colors",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute top-1 left-1 size-7 rounded-full bg-surface shadow-card transition-transform duration-200",
          isDark && "translate-x-[2rem]",
        )}
      />
      <Sun
        aria-hidden
        className={cn(
          "relative z-10 ml-[0.625rem] size-4 transition-colors",
          isDark ? "text-ink-soft" : "text-warning-ink",
        )}
      />
      <Moon
        aria-hidden
        className={cn(
          "relative z-10 ml-4 size-4 transition-colors",
          isDark ? "text-tint-ink" : "text-ink-soft",
        )}
      />
    </button>
  );
}
