"use client";

import { FilterField } from "@/components/shared/table-toolbar";
import { Select } from "@/components/ui/form-controls";
import type { FormOptions } from "../api";
import { useFormOptions } from "../hooks";

type OptionFilterProps = {
  label: string;
  /** Text of the choice that means "no filter". */
  allLabel: string;
  /** Which list of choices to use. */
  field: keyof FormOptions;
  value: string;
  onChange: (value: string) => void;
};

/**
 * A dropdown for one filter, with its choices loaded from the API. It is meant for the
 * Filter panel, which mounts it when opened, so the request is only made when needed.
 */
export function OptionFilter({
  label,
  allLabel,
  field,
  value,
  onChange,
}: OptionFilterProps) {
  const options = useFormOptions()[field];
  // The chosen value stays in the list while the options are still loading, so the
  // box never shows "All" for a moment when a filter is already in use.
  const shown = value && !options.includes(value) ? [value, ...options] : options;

  return (
    <FilterField label={label}>
      <Select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{allLabel}</option>
        {shown.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </Select>
    </FilterField>
  );
}
