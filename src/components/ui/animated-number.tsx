"use client";

import { useCallback } from "react";
import CountUp from "react-countup";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

const DURATION_SECONDS = 1.2;
/**
 * CountUp animates progress from 0 to this number, which is then scaled to the real
 * value. Above 999 the library switches to a two-stage curve that speeds up halfway,
 * so counting a value such as 1,248 directly would not ease out smoothly.
 */
const STEPS = 999;

const easeOutCubic = (time: number, start: number, change: number, duration: number) =>
  start + change * (1 - (1 - Math.min(time / duration, 1)) ** 3);

type AnimatedNumberProps = {
  value: number;
  /** Holds the number at zero until this becomes true. */
  start: boolean;
};

/** Counts from 0 to the value. Whole numbers and one decimal place are supported. */
export function AnimatedNumber({ value, start }: AnimatedNumberProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const decimals = Number.isInteger(value) ? 0 : 1;

  const format = useCallback(
    (number: number) =>
      number.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [decimals],
  );
  // A stable function: CountUp starts again whenever this changes.
  const formatStep = useCallback(
    (step: number) => format((value * step) / STEPS),
    [format, value],
  );

  const finalText = format(value);

  return (
    <span className="tabular-nums">
      {/* Screen readers get the result only, not every step of the animation. */}
      <span className="sr-only">{finalText}</span>
      <span aria-hidden>
        {prefersReducedMotion ? (
          finalText
        ) : start ? (
          <CountUp
            key={value}
            end={STEPS}
            duration={DURATION_SECONDS}
            easingFn={easeOutCubic}
            formattingFn={formatStep}
          />
        ) : (
          format(0)
        )}
      </span>
    </span>
  );
}
