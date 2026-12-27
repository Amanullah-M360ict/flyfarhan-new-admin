'use client';
import { useState } from 'react';
import { format, parseISO, isValid } from 'date-fns';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select';
export function FilterSelect({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <Select items={options} value={value} onValueChange={(v) => onChange(v ?? 'all')}>
      <SelectTrigger aria-label={label} className='w-full'>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent>
        {options.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
export function DateFilter({
  id,
  min,
  max,
  label,
  value,
  onChange
}: {
  id?: string;
  min?: string;
  max?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const date = value ? parseISO(value) : undefined;
  const from = min ? parseISO(min) : undefined;
  const before = max ? parseISO(max) : undefined;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type='button'
            variant='outline'
            aria-label={label}
            className='w-full justify-start gap-2 font-normal'
          />
        }
      >
        <Icons.calendar className='size-3.5 text-muted-foreground' />
        {date && isValid(date) ? format(date, 'dd MMM yy') : label}
      </PopoverTrigger>
      <PopoverContent align='start' className='w-auto p-0'>
        <Calendar
          mode='single'
          selected={date && isValid(date) ? date : undefined}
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
