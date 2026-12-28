'use client';
import { useEffect, useId, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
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
import { activeFareOptionsQuery } from '../api/queries';
import type { TGroupFare } from '../api/types';
export function fareOptionLabel(fare: TGroupFare) {
  return [
    `#${fare.id}`,
    [fare.origin, fare.destination].filter(Boolean).join(' - '),
    fare.carrier_code,
    fare.travel_date,
    fare.pnr ? `PNR ${fare.pnr}` : ''
  ]
    .filter(Boolean)
    .join(' / ');
}
/** Picks one active group fare; the API stores the fare's `id` in a hold's `flight_id`. */
export function FareSelect({
  value,
  onSelect,
  label,
  id
}: {
  value: string;
  onSelect: (fare: TGroupFare) => void;
  label: string;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<{ value: string; label: string } | null>(null);
  const listId = useId();
  const [term, setTerm] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setTerm(search.trim().toLowerCase().replace(/^#/, '')), 350);
    return () => clearTimeout(timer);
  }, [search]);
  const query = useInfiniteQuery({ ...activeFareOptionsQuery(term), enabled: open });
  const fares = [
    ...new Map(
      (query.data?.pages ?? []).flatMap((page) => page.data ?? []).map((fare) => [fare.id, fare])
    ).values()
  ];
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
            className='w-full min-w-0 justify-between font-normal'
          />
        }
      >
        <span className='truncate'>
          {value ? (selected?.value === value ? selected.label : 'Group fare #' + value) : label}
        </span>
        <Icons.chevronsUpDown className='size-3 opacity-50' />
      </PopoverTrigger>
      <PopoverContent className='w-[380px] max-w-[90vw] p-0'>
        <Command shouldFilter={false}>
          <CommandInput
            value={search}
            onValueChange={setSearch}
            placeholder='Search route, carrier, PNR or #id...'
          />
          <CommandList id={listId}>
            <CommandEmpty>
              {query.isFetching
                ? 'Loading...'
                : query.isError
                  ? 'Unable to load group fares.'
                  : 'No active group fare found.'}
            </CommandEmpty>
            {query.isError && (
              <Button type='button' size='sm' variant='ghost' onClick={() => void query.refetch()}>
                Retry
              </Button>
            )}
            {fares.map((fare) => (
              <CommandItem
                key={fare.id}
                value={String(fare.id)}
                disabled={Number(fare.availability?.available_seats ?? 0) <= 0}
                onSelect={() => {
                  setSelected({ value: String(fare.id), label: fareOptionLabel(fare) });
                  onSelect(fare);
                  setOpen(false);
                }}
              >
                <span className='flex w-full items-center justify-between gap-2'>
                  <span className='truncate'>{fareOptionLabel(fare)}</span>
                  <span className='shrink-0 text-xs text-muted-foreground tabular-nums'>
                    {fare.availability?.available_seats ?? 0} seats
                  </span>
                </span>
              </CommandItem>
            ))}
          </CommandList>
          {(query.hasNextPage || query.isFetchNextPageError) && (
            <div className='border-t p-2'>
              <Button
                type='button'
                size='sm'
                variant='ghost'
                className='w-full'
                disabled={query.isFetching}
                onClick={() => void query.fetchNextPage().catch(() => {})}
              >
                {query.isFetching
                  ? 'Loading more fares...'
                  : query.isFetchNextPageError
                    ? 'Retry loading more fares'
                    : 'Load more fares'}
              </Button>
            </div>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
