"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "dt-theme";

/**
 * Runs in the page head before anything is painted, so a returning visitor never sees
 * a flash of the wrong theme. The app is light unless the visitor chose dark, whatever
 * the system setting is.
 */
export const THEME_INIT_SCRIPT = `(function(){try{document.documentElement.dataset.theme=localStorage.getItem("${STORAGE_KEY}")==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}})()`;

function subscribe(onChange: () => void) {
  // The attribute on <html> is the single source of truth for the current theme.
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

const getSnapshot = (): Theme =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

/** The theme before the browser can tell: the page is light until proven otherwise. */
const getServerSnapshot = (): Theme => "light";

export function useTheme() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function setTheme(theme: Theme) {
  const apply = () => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Private browsing may block storage; the choice then lasts for this visit only.
    }
  };

  const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || !document.startViewTransition) {
    apply();
    return;
  }
  // The browser fades from a picture of the old page to the new one in one step,
  // which is smoother than animating every element's colors separately.
  document.startViewTransition(apply);
}
