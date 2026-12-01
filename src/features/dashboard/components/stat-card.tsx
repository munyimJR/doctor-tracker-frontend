"use client";

import type { LucideIcon } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Card } from "@/components/ui/card";
import { useInViewOnce } from "@/hooks/use-in-view-once";

type StatCardProps = {
  label: string;
  value: number;
  note: string;
  icon: LucideIcon;
};

export function StatCard({ label, value, note, icon: Icon }: StatCardProps) {
  const [cardRef, isInView] = useInViewOnce();

  return (
    <Card ref={cardRef} className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-ink-soft">{label}</p>
        <span className="hidden rounded-lg bg-primary-100 p-2 text-primary-700 sm:block">
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <p className="mt-2 font-display text-3xl font-extrabold tracking-tight">
        <AnimatedNumber value={value} start={isInView} />
      </p>
      <p className="mt-1 text-xs text-ink-soft">{note}</p>
    </Card>
  );
}
