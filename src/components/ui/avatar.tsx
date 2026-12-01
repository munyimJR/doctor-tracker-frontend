import { cn } from "@/lib/cn";
import { getInitials } from "@/lib/format";

const palette = [
  "bg-primary-100 text-primary-800",
  "bg-info-soft text-info-ink",
  "bg-warning-soft text-warning-ink",
  "bg-success-soft text-success-ink",
  "bg-danger-soft text-danger-ink",
];

/** Initials avatar. The color is derived from the name, so it stays stable. */
export function Avatar({ name, className }: { name: string; className?: string }) {
  const hash = [...name].reduce((sum, character) => sum + character.charCodeAt(0), 0);

  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold",
        palette[hash % palette.length],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
