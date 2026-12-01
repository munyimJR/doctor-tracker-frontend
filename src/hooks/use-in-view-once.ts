"use client";

import { useCallback, useState } from "react";

/**
 * Becomes true the first time the element is visible in the viewport, and stays
 * true. Attach the returned ref to the element to watch.
 */
export function useInViewOnce(threshold = 0.4) {
  const [isInView, setIsInView] = useState(false);

  const ref = useCallback(
    (element: Element | null) => {
      if (!element) return;
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          setIsInView(true);
          observer.disconnect();
        },
        { threshold },
      );
      observer.observe(element);
      return () => observer.disconnect();
    },
    [threshold],
  );

  return [ref, isInView] as const;
}
