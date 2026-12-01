import { useId } from "react";

/**
 * The Doctor Tracker mark: a heartbeat line for care, with a small dot for tracking.
 * Keep it in step with src/app/icon.svg, which is the same artwork for the browser tab.
 */
export function LogoMark({ className }: { className?: string }) {
  // Two marks can be on one page (sidebar and mobile menu), so each needs its own id.
  const gradientId = useId();

  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient
          id={gradientId}
          x1="4"
          y1="2"
          x2="28"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#3c9a8e" />
          <stop offset="1" stopColor="#0d4049" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${gradientId})`} />
      <path
        d="M5 17.5h5.6l2.6-7.5 4.2 12.5 2.8-8.2 1.4 3.2H27"
        fill="none"
        stroke="#fff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="25.5" cy="7.5" r="2.2" fill="#b2f2d8" />
    </svg>
  );
}
