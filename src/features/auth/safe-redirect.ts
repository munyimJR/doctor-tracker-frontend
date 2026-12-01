const DEFAULT_PATH = "/dashboard";

/**
 * Accepts only paths on this site as the "next" destination after sign-in, which
 * prevents an open redirect through a crafted link.
 */
export function getSafeRedirect(next: string | undefined, origin: string) {
  if (!next?.startsWith("/")) return DEFAULT_PATH;

  const url = new URL(next, origin);
  if (url.origin !== origin || url.pathname === "/login") return DEFAULT_PATH;

  return url.pathname + url.search;
}
