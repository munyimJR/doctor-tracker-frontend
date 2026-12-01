import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

type StatCardProps = {
  label: string;
  value: string;
  note: string;
  icon: LucideIcon;
};

export function StatCard({ label, value, note, icon: Icon }: StatCardProps) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-ink-soft">{label}</p>
        <span className="hidden rounded-lg bg-primary-100 p-2 text-primary-700 sm:block">
          <Icon className="size-4" aria-hidden />
        </span>
      </div>
      <p className="mt-2 font-display text-3xl font-extrabold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-ink-soft">{note}</p>
    </Card>
  );
}
