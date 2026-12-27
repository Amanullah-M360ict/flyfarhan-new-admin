'use client';
import { useState } from 'react';
import { format, parseISO, isValid } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Icons } from '@/components/icons';
import { PaginatedAgencySelect } from '@/features/flight-booking/components/lookups';
import { statusOptions, typeOptions } from '../api/types';
export function FilterSelect({
  id,
  label,
  value,
  options,
  onChange
}: {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className='space-y-1'>
      <Label htmlFor={id} className='text-[11px] text-muted-foreground'>
        {label}
      </Label>
      <Select items={options} value={value} onValueChange={(next) => onChange(next ?? '')}>
        <SelectTrigger id={id} size='sm' className='min-w-28 text-xs'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value} className='text-xs'>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
function FilterDate({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const parsed = value ? parseISO(value) : undefined;
  const selected = parsed && isValid(parsed) ? parsed : undefined;
  return (
    <div className='space-y-1'>
      <p className='text-[11px] font-medium text-muted-foreground'>{label}</p>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              size='sm'
              variant='outline'
              className='min-w-32 justify-start gap-2 text-xs'
              aria-label={label}
            />
          }
        >
          <Icons.calendar className='size-3.5' />
          {selected ? format(selected, 'dd MMM yy') : label}
        </PopoverTrigger>
        <PopoverContent align='start' className='w-auto p-0'>
          <Calendar
            mode='single'
            selected={selected}
            onSelect={(date) => {
              onChange(date ? format(date, 'yyyy-MM-dd') : '');
              setOpen(false);
            }}
            defaultMonth={selected}
          />
          {value && (
            <div className='border-t p-2'>
              <Button
                size='xs'
                variant='ghost'
                className='w-full'
                onClick={() => {
                  onChange('');
                  setOpen(false);
                }}
              >
                Clear date
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
export function OverdraftFilters({
  values,
  onChange,
  onClear
}: {
  values: { agency_id: string; status: string; type: string; from_date: string; to_date: string };
  onChange: (key: keyof typeof values, value: string) => void;
  onClear: () => void;
}) {
  const hasFilters = Object.values(values).some(Boolean);
  return (
    <div className='flex flex-wrap items-end gap-2 rounded-lg border bg-card p-2.5'>
      <div className='w-full space-y-1 sm:w-52'>
        <p className='text-[11px] font-medium text-muted-foreground'>Agency</p>
        <div className='[&_button]:h-7 [&_button]:text-xs'>
          <PaginatedAgencySelect
            value={values.agency_id}
            onChange={(value) => onChange('agency_id', value)}
          />
        </div>
      </div>
      <FilterSelect
        id='overdraft-status'
        label='Status'
        value={values.status}
        options={statusOptions}
        onChange={(value) => onChange('status', value)}
      />
      <FilterSelect
        id='overdraft-type'
        label='Type'
        value={values.type}
        options={typeOptions}
        onChange={(value) => onChange('type', value)}
      />
      <FilterDate
        label='From date'
        value={values.from_date}
        onChange={(value) => onChange('from_date', value)}
      />
      <FilterDate
        label='To date'
        value={values.to_date}
        onChange={(value) => onChange('to_date', value)}
      />
      {hasFilters && (
        <Button size='sm' variant='ghost' className='text-xs text-destructive' onClick={onClear}>
          <Icons.close className='size-3.5' />
          Clear filters
        </Button>
      )}
    </div>
  );
}
