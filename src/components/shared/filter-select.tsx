import { Select } from "@/components/ui/form-controls";
import { FilterField } from "./table-toolbar";

type FilterSelectProps = {
  label: string;
  /** Text of the choice that means "no filter". */
  allLabel: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

/** A labelled dropdown for one filter in the Filter panel. */
export function FilterSelect({
  label,
  allLabel,
  value,
  options,
  onChange,
}: FilterSelectProps) {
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
