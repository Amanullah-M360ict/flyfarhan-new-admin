'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { bookingRequest, GetAgencyList, type IAgency } from '../api/service';
import countries from '../countries.json';

type Option = { value: string; label: string };
function Lookup({
  value,
  onChange,
  kind,
  initial = [],
  clearLabel
}: {
  value: string;
  onChange: (value: string) => void;
  kind: 'airports' | 'airlines' | 'agencies' | 'countries';
  initial?: Option[];
  clearLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [selected, setSelected] = useState<Option>();
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search), 350);
    return () => clearTimeout(timer);
  }, [search]);
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ['booking-lookup', kind, debounced, page],
    enabled: open && kind !== 'countries',
    staleTime: 60_000,
    queryFn: async ({ signal }) => {
      if (kind === 'agencies') {
        const result = await GetAgencyList({ page, limit: 20, agency_name: debounced }, signal);
        return (result.data ?? []).map((a) => ({ value: String(a.id), label: a.agency_name }));
      }
      const params = new URLSearchParams({
        name: kind === 'airports' ? debounced.toUpperCase() : debounced,
        skip: String((page - 1) * 20),
        limit: '20'
      });
      const result = await bookingRequest<Record<string, unknown>[]>('/' + kind + '?' + params, {
        signal
      });
      return (result.data ?? []).map((item) => ({
        value: String(kind === 'airports' ? item.iata_code : item.code),
        label: String(item.name)
      }));
    }
  });
  const options =
    kind === 'countries'
      ? countries
          .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
          .map((c) => ({ value: String(c.id), label: c.name }))
      : (query.data ?? initial);
  const label =
    selected?.value === value
      ? selected.label
      : initial.find((o) => o.value === value)?.label ||
        options.find((o) => o.value === value)?.label ||
        value;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type='button'
            variant='outline'
            className='w-full justify-between font-normal truncate'
          />
        }
      >
        {label || 'Select ' + kind}
      </PopoverTrigger>
      <PopoverContent className='w-72 p-2 space-y-2'>
        <Input
          placeholder={'Search ' + kind}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <div className='max-h-56 overflow-y-auto space-y-1'>
          {clearLabel && (
            <Button
              type='button'
              size='sm'
              variant='ghost'
              className='w-full justify-start'
              onClick={() => {
                setSelected(undefined);
                onChange('');
                setOpen(false);
              }}
            >
              {clearLabel}
            </Button>
          )}
          {query.isFetching && kind !== 'countries' ? (
            <p className='p-2 text-xs'>Loading…</p>
          ) : query.isError ? (
            <Button onClick={() => void query.refetch()}>Retry</Button>
          ) : (
            options.map((item) => (
              <button
                key={item.value}
                type='button'
                className='block w-full rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted'
                onClick={() => {
                  setSelected(item);
                  onChange(item.value);
                  setOpen(false);
                }}
              >
                {item.label} {kind !== 'countries' && kind !== 'agencies' && '(' + item.value + ')'}
              </button>
            ))
          )}
          {!query.isFetching && !options.length && (
            <p className='p-2 text-xs text-muted-foreground'>No results</p>
          )}
        </div>
        {kind !== 'countries' && (
          <div className='flex justify-between'>
            <Button
              type='button'
              size='xs'
              variant='outline'
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              type='button'
              size='xs'
              variant='outline'
              disabled={options.length < 20}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
export function SelectAirport({
  defaultValue,
  onSelect
}: {
  defaultValue?: string;
  onSelect: (airport: { iata_code: string }) => void;
}) {
  return (
    <Lookup
      kind='airports'
      value={defaultValue ?? ''}
      onChange={(value) => onSelect({ iata_code: value })}
    />
  );
}
export function SelectAirline({
  airline,
  setAirline
}: {
  airline: string;
  setAirline: (value: string) => void;
  name?: string;
  placeholder?: string;
}) {
  return <Lookup kind='airlines' value={airline} onChange={setAirline} />;
}
export function SelectCountry({
  value,
  setValue
}: {
  value: string;
  setValue: (value: string) => void;
}) {
  return <Lookup kind='countries' value={value} onChange={setValue} />;
}
export function PaginatedAgencySelect({
  value,
  onChange,
  initialAgencies = [],
  clearLabel
}: {
  value: string;
  onChange: (value: string) => void;
  initialAgencies?: IAgency[];
  clearLabel?: string;
}) {
  return (
    <Lookup
      kind='agencies'
      clearLabel={clearLabel}
      value={value}
      onChange={onChange}
      initial={initialAgencies.map((a) => ({ value: String(a.id), label: a.agency_name }))}
    />
  );
}
