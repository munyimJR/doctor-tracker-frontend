import { LogoMark } from "./logo-mark";

export function Brand() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="size-9 shrink-0" />
      <span className="font-display text-lg font-extrabold tracking-tight">
        Doctor <span className="text-primary-500">Tracker</span>
      </span>
    </span>
  );
}
