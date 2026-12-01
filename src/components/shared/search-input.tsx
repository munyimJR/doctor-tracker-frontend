"use client";

import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/form-controls";
import { cn } from "@/lib/cn";

type SearchInputProps = {
  value: string;
  onSearch: (value: string) => void;
  label: string;
  placeholder: string;
  className?: string;
};

const DEBOUNCE_MS = 350;

/**
 * Typing updates only this component. The parent is told after a short pause,
 * which avoids a request and a table re-render on every key press.
 */
export function SearchInput({
  value,
  onSearch,
  label,
  placeholder,
  className,
}: SearchInputProps) {
  const [text, setText] = useState(value);
  const [previousValue, setPreviousValue] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Follow outside changes such as "Reset" or the browser's back button.
  if (value !== previousValue) {
    setPreviousValue(value);
    if (value !== text.trim()) setText(value);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className={cn("relative", className)}>
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-soft"
        aria-hidden
      />
      <Input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        className="pl-9"
        value={text}
        maxLength={100}
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => onSearch(next.trim()), DEBOUNCE_MS);
        }}
      />
    </div>
  );
}
