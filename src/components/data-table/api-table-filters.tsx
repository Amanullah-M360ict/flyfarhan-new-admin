'use client';
import { useState, type ReactNode } from 'react';
import { format, parseISO, isValid } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
import { dataTableFilterClassName } from './data-table-styles';
export type FilterOption = { value: string; label: string; disabled?: boolean };
export function DataTableFilters({
  children,
  actions,
  onReset,
  resetLabel = 'Clear filters',
  disabled = false,
  className
}: {
  children: ReactNode;
  actions?: ReactNode;
  onReset?: () => void;
  resetLabel?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div
      data-slot='data-table-filters'
      className={cn('flex min-w-0 flex-wrap items-end gap-2', dataTableFilterClassName, className)}
    >
      {children}
      {(actions || onReset) && (
        <div className='ml-auto flex flex-wrap items-center gap-2'>
          {onReset && (
            <Button type='button' size='sm' variant='ghost' disabled={disabled} onClick={onReset}>
              {resetLabel}
            </Button>
          )}
          {actions}
        </div>
      )}
    </div>
  );
}
export function DataTableFilterField({
  label,
  id,
  children,
  className
}: {
  label: string;
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      <Label htmlFor={id} className='h-4 text-xs leading-4 whitespace-nowrap'>
        {label}
      </Label>
      {children}
    </div>
  );
}
const emptyValue = '__data_table_empty__';
export function DataTableSelectFilter({
  label,
  value,
  options,
  onChange,
  disabled = false,
  className,
  id
}: {
  label: string;
  value: string;
  options: readonly FilterOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
}) {
  const shown =
    options.some((option) => option.value === value) || !value
      ? options
      : [...options, { value, label: value }];
  const items = shown.map((option) => ({ ...option, value: option.value || emptyValue }));
  return (
    <Select
      items={items}
      value={value || emptyValue}
      disabled={disabled}
      onValueChange={(next) => {
        if (next !== null) onChange(next === emptyValue ? '' : next);
      }}
    >
      <SelectTrigger
        size='sm'
        id={id}
        aria-label={label}
        className={cn('h-7 w-full min-w-0 rounded-md px-2 py-0 text-xs', className)}
      >
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent className='text-xs'>
        {items.map((option) => (
          <SelectItem
            className='text-xs'
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
export function DataTableDateFilter({
  id,
  min,
  max,
  label,
  value,
  onChange,
  disabled = false
}: {
  id?: string;
  min?: string;
  max?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const date = value ? parseISO(value) : undefined,
    from = min ? parseISO(min) : undefined,
    before = max ? parseISO(max) : undefined;
  const [year] = useState(() => new Date().getFullYear());
  const selectedDate = date && isValid(date) ? date : undefined;
  const startMonth =
    from && isValid(from)
      ? from
      : new Date(Math.min(year - 100, selectedDate?.getFullYear() ?? year), 0);
  const endMonth =
    before && isValid(before)
      ? before
      : new Date(Math.max(year + 20, selectedDate?.getFullYear() ?? year), 11);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type='button'
            variant='outline'
            disabled={disabled}
            aria-label={label}
            className='h-7 w-full justify-start gap-1.5 rounded-md px-2 text-xs font-normal'
          />
        }
      >
        <Icons.calendar className='size-3.5 text-muted-foreground' />
        {date && isValid(date) ? format(date, 'dd MMM yy') : label}
      </PopoverTrigger>
      <PopoverContent align='start' className='w-auto p-0'>
        <Calendar
          mode='single'
          captionLayout='dropdown'
          startMonth={startMonth}
          endMonth={endMonth}
          defaultMonth={selectedDate}
          selected={selectedDate}
          disabled={(day) =>
            !!((from && isValid(from) && day < from) || (before && isValid(before) && day > before))
          }
          onSelect={(day) => {
            onChange(day ? format(day, 'yyyy-MM-dd') : '');
            setOpen(false);
          }}
        />
        <Button
          type='button'
          variant='ghost'
          size='sm'
          onClick={() => {
            onChange('');
            setOpen(false);
          }}
        >
          Clear date
        </Button>
      </PopoverContent>
    </Popover>
  );
}
export function DataTableSearchFilter({
  label = 'Search',
  value,
  onChange,
  onSearch,
  placeholder = 'Search...',
  disabled = false,
  className
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  onSearch?: () => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div role='search' className={cn('flex min-w-0 items-center gap-2', className)}>
      <Input
        aria-label={label}
        className='h-7 rounded-md px-2 text-xs'
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && onSearch) {
            event.preventDefault();
            onSearch();
          }
        }}
      />
      {onSearch && (
        <Button type='button' size='sm' variant='outline' disabled={disabled} onClick={onSearch}>
          <Icons.search className='size-3.5' />
          Search
        </Button>
      )}
    </div>
  );
}
