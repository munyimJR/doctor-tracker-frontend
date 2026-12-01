import { ChevronDown } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const controlClasses = cn(
  "h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink transition-colors",
  "placeholder:text-ink-soft/70 hover:border-line-strong",
  "focus:border-primary-500 focus:ring-3 focus:ring-primary-100 focus:outline-none",
  "disabled:cursor-not-allowed disabled:bg-muted disabled:text-ink-soft",
  "aria-invalid:border-danger aria-invalid:focus:ring-danger-soft",
);

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlClasses, className)} {...props} />;
}

/** Native select: accessible by default and uses the system picker on phones. */
export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <div className={cn("relative", className)}>
      <select className={cn(controlClasses, "appearance-none truncate pr-9")} {...props}>
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-soft"
        aria-hidden
      />
    </div>
  );
}

type FieldControlProps = {
  id: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
};

type FieldProps = {
  label: string;
  error?: string;
  className?: string;
  children: (controlProps: FieldControlProps) => ReactNode;
};

/** Connects a label and an error message to a form control. */
export function Field({ label, error, className, children }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="text-xs font-medium text-danger-ink">
          {error}
        </p>
      )}
    </div>
  );
}
