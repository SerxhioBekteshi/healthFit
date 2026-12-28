import React from 'react';
import { Select, type SelectOption } from '@/components/ui/Select';

interface FilterSelectProps<T extends string> {
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  label: string;
}

// A pill-shaped dropdown for the toolbar of a Table, next to the search box.
export function FilterSelect<T extends string>({
  value,
  options,
  onChange,
  label,
}: FilterSelectProps<T>) {
  return (
    <Select
      variant="filter"
      label={label}
      value={value}
      options={options}
      onChange={onChange}
    />
  );
}
