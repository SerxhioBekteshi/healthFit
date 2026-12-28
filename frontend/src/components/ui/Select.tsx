import React from 'react';
import {
  Listbox,
  ListboxButton,
  ListboxLabel,
  ListboxOption,
  ListboxOptions,
} from '@headlessui/react';
import { Icon } from '@/components/ui/Icon';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  count?: number;
  disabled?: boolean;
}

interface SelectProps<T extends string> {
  id?: string;
  label: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  variant?: 'field' | 'filter' | 'pagination';
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  hideLabel?: boolean;
}

const optionLabel = <T extends string>(option: SelectOption<T>): string =>
  option.count === undefined
    ? option.label
    : `${option.label} (${option.count})`;

export function Select<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
  variant = 'field',
  placeholder,
  disabled = false,
  className = '',
  hideLabel = false,
}: SelectProps<T>) {
  const selected = options.find((option) => option.value === value);
  const isFilter = variant === 'filter';
  const isPagination = variant === 'pagination';

  return (
    <Listbox value={value} onChange={onChange} disabled={disabled}>
      <div className={`${isFilter || isPagination ? 'inline-flex' : 'inline-grid w-fit max-w-full gap-1.5'} ${className}`}>
        {!isFilter && !isPagination ? (
          <ListboxLabel className={hideLabel ? 'sr-only' : 'text-xs font-medium text-bone/60'}>
            {label}
          </ListboxLabel>
        ) : null}
        <ListboxButton
          id={id}
          aria-label={label}
          className={`group inline-flex items-center justify-between gap-3 border text-left text-sm text-bone outline-none transition disabled:cursor-not-allowed disabled:opacity-50 data-[open]:border-signal/60 data-[open]:ring-2 data-[open]:ring-signal/15 ${
            isPagination
              ? 'rounded-lg border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium hover:border-signal/40 hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-signal/25'
              : isFilter
              ? 'rounded-full border-white/10 bg-white/[0.05] py-2 pl-4 pr-3 font-medium hover:border-signal/40 hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-signal/25'
              : 'max-w-full rounded-xl border-white/15 bg-white/[0.04] px-3.5 py-2.5 hover:border-signal/40 hover:bg-white/[0.07] focus-visible:ring-2 focus-visible:ring-signal/25'
          }`}
        >
          <span className="min-w-0 truncate">
            {selected ? optionLabel(selected) : placeholder ?? label}
          </span>
          <Icon
            name="chevron"
            className="h-3.5 w-3.5 shrink-0 rotate-90 text-bone/50 transition group-data-[open]:rotate-[270deg] group-data-[open]:text-signal"
          />
        </ListboxButton>
      </div>
      <ListboxOptions
        anchor="bottom start"
        transition
        className={`app-shell z-50 max-h-72 origin-top overflow-y-auto rounded-xl border border-white/10 bg-graphite p-1.5 text-bone shadow-[0_20px_50px_var(--shadow)] [--anchor-gap:6px] transition duration-150 ease-out focus:outline-none data-[closed]:scale-95 data-[closed]:opacity-0 ${
          isPagination ? 'min-w-[7rem]' : 'min-w-[12rem]'
        } ${
          isFilter || isPagination ? '' : 'w-[var(--button-width)]'
        }`}
      >
        {options.map((option) => (
          <ListboxOption
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm text-bone/75 transition data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40 data-[focus]:bg-white/[0.07] data-[selected]:font-semibold data-[selected]:text-signal"
          >
            {({ selected: isSelected }) => (
              <>
                <span className="min-w-0 break-words">{optionLabel(option)}</span>
                <Icon
                  name="check"
                  className={`h-4 w-4 shrink-0 ${isSelected ? 'text-signal' : 'opacity-0'}`}
                />
              </>
            )}
          </ListboxOption>
        ))}
      </ListboxOptions>
    </Listbox>
  );
}
