'use client';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Command,
  CommandInput,
  CommandList,
  CommandItem,
  CommandEmpty
} from '@/components/ui/command';
import { Icons } from '@/components/icons';
import timezones from '../data/country-timezones.json';

export function TimeZoneSelect({
  value,
  onChange,
  label,
  id,
  invalid = false
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  id?: string;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim().toLowerCase()), 400);
    return () => clearTimeout(timer);
  }, [search]);
  const options = timezones.filter(
    (zone) => zone.label.toLowerCase().includes(query) || zone.country.toLowerCase().includes(query)
  );
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type='button'
            variant='outline'
            aria-label={label}
            aria-invalid={invalid}
            aria-describedby={invalid ? `${id}-error` : undefined}
            className='w-full justify-between font-normal'
          />
        }
      >
        {value || 'Select time zone'}
        <Icons.chevronsUpDown className='size-3 opacity-50' />
      </PopoverTrigger>
      <PopoverContent align='start' className='w-[320px] max-w-[90vw] p-0'>
        <Command shouldFilter={false}>
          <CommandInput
            placeholder='Search time zone or country'
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className='max-h-[300px]'>
            <CommandEmpty>No results found.</CommandEmpty>
            {options.map((zone, index) => (
              <CommandItem
                key={zone.label + '-' + index}
                value={zone.label + '-' + index}
                onSelect={() => {
                  onChange(zone.value);
                  setOpen(false);
                }}
                className='py-1'
              >
                {zone.label}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
