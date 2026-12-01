import { Plus } from "lucide-react";

export function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary-500 text-white">
        <Plus className="size-5" strokeWidth={3} aria-hidden />
      </span>
      <span className="font-display text-lg font-extrabold tracking-tight">
        Doctor Tracker
      </span>
    </span>
  );
}
