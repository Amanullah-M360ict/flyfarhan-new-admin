'use client';
import { useState, useEffect, useId } from 'react';
import { useQuery } from '@tanstack/react-query';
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
import { groupFareQueries } from '../api/queries';
import type { Lookup } from '../api/types';
export function LookupSelect({
  kind,
  value,
  onSelect,
  label,
  id,
  compactValue = false,
  displayLabel,
  invalid = false,
  onClear
}: {
  kind: string;
  value: string;
  onSelect: (item: Lookup) => void;
  label: string;
  id?: string;
  compactValue?: boolean;
  displayLabel?: string;
  invalid?: boolean;
  onClear?: () => void;
}) {
  const [open, setOpen] = useState(false),
    [search, setSearch] = useState(''),
    [selected, setSelected] = useState<{ value: string; label: string } | null>(null);
  const [deferred, setDeferred] = useState('');
  const listId = useId();
  useEffect(() => {
    const timer = setTimeout(() => setDeferred(search), 350);
    return () => clearTimeout(timer);
  }, [search]);
  const query = useQuery({
    ...groupFareQueries.lookup(kind, deferred),
    enabled: open
  });
  const valueOf = (item: Lookup) =>
    kind === 'agencies' || kind === 'countries' || kind === 'flights'
      ? String(item.id)
      : kind === 'vendors'
        ? String(item.api)
        : kind === 'airports'
          ? String(item.iata_code)
          : String(item.code);
  const title = (item: Lookup) => {
    if (kind !== 'flights')
      return (
        item.agency_name ||
        item.api ||
        [item.iata_code || item.code, item.name].filter(Boolean).join(' - ')
      );
    return (
      [
        [item.origin, item.destination].filter(Boolean).join(' - '),
        [item.carrier, item.flight_number].filter(Boolean).join(' ')
      ]
        .filter(Boolean)
        .join(' | ') ||
      (item.name ?? String(item.id))
    );
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type='button'
            variant='outline'
            aria-label={label}
            role='combobox'
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-invalid={invalid}
            aria-describedby={invalid ? `${id}-error` : undefined}
            className='w-full min-w-0 justify-between font-normal'
          />
        }
      >
        <span className='truncate'>
          {value
            ? compactValue
              ? value
              : selected?.value === value
                ? selected.label
                : displayLabel
                  ? displayLabel
                  : title(
                      (query.data?.data ?? []).find((item) => valueOf(item) === value) ?? {
                        id: 0,
                        name: value
                      }
                    )
            : label}
        </span>
        <Icons.chevronsUpDown className='size-3 opacity-50' />
      </PopoverTrigger>
      <PopoverContent className='w-[340px] max-w-[90vw] p-0'>
        <Command shouldFilter={false}>
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder={'Search ' + label.toLowerCase()}
          />
          <CommandList id={listId}>
            {onClear && (
              <CommandItem
                value='clear-selection'
                onSelect={() => {
                  onClear();
                  setOpen(false);
                }}
              >
                {label}
              </CommandItem>
            )}
            <CommandEmpty>
              {query.isFetching
                ? 'Loading...'
                : query.isError
                  ? 'Unable to load options.'
                  : 'No results'}
            </CommandEmpty>
            {query.isError && (
              <Button type='button' size='sm' variant='ghost' onClick={() => void query.refetch()}>
                Retry
              </Button>
            )}
            {(query.data?.data ?? []).map((item) => (
              <CommandItem
                key={item.id}
                value={String(item.id)}
                onSelect={() => {
                  setSelected({
                    value: valueOf(item),
                    label: title(item)
                  });
                  onSelect(item);
                  setOpen(false);
                }}
              >
                {title(item)}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
