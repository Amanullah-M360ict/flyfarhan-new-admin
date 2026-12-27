'use client';

import { LoadingButton as Button } from '@/components/ui/loading-button';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';
import { FormEvent, useRef, useTransition } from 'react';

type Props = {
  filters: {
    agency_id: string;
    api: string;
    search_id: string;
    flight_id: string;
    recovered: string;
    limit: number;
  };
};

export default function FailedBookingFilters({ filters }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();

    new FormData(event.currentTarget).forEach((value, name) => {
      if (typeof value === 'string' && value !== '') {
        params.set(name, value);
      }
    });

    params.set('page', '1');
    params.set('limit', String(filters.limit));
    startTransition(() => {
      router.push(`/dashboard/flight-booking/failed?${params.toString()}`, {
        scroll: false
      });
    });
  };

  const resetFilters = () => {
    formRef.current?.reset();
    startTransition(() => {
      router.push('/dashboard/flight-booking/failed', { scroll: false });
    });
  };

  return (
    <form
      ref={formRef}
      onSubmit={applyFilters}
      aria-busy={isPending}
      className='grid gap-3 rounded-lg border bg-card p-4 md:grid-cols-3 xl:grid-cols-6'
    >
      <Input name='agency_id' defaultValue={filters.agency_id} placeholder='Agency ID' />
      <Input name='api' defaultValue={filters.api} placeholder='Provider (exact)' />
      <Input name='search_id' defaultValue={filters.search_id} placeholder='Search ID (exact)' />
      <Input name='flight_id' defaultValue={filters.flight_id} placeholder='Flight ID (exact)' />
      <select
        name='recovered'
        defaultValue={filters.recovered}
        className='h-9 rounded-md border border-input bg-transparent px-3 text-sm'
      >
        <option value=''>All recovery states</option>
        <option value='false'>Not recovered</option>
        <option value='true'>Recovered</option>
      </select>
      <div className='flex gap-2'>
        <Button type='submit' size='sm' loading={isPending}>
          Filter
        </Button>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={resetFilters}
          disabled={isPending}
        >
          Reset
        </Button>
      </div>
    </form>
  );
}
