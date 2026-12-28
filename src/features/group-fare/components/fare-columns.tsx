/* oxlint-disable shadcn/no-raw-colors -- Preserve existing feature column styling during the common-list migration. */
'use client';
import { type ApiDataColumn } from '@/components/data-table/api-data-table';

import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Checkbox } from '@/components/ui/checkbox';

import { Icons } from '@/components/icons';

import { type FareAction } from './fare-actions';

import type { ReactNode } from 'react';
const money = (value: unknown) =>
  Number(value ?? 0).toLocaleString('en-BD', { maximumFractionDigits: 2 });
const types = [
  { value: 'ONE_WAY', label: 'One way' },
  { value: 'ROUND_TRIP', label: 'Round trip' },
  { value: 'MULTI_CITY', label: 'Multi city' }
];

type Row = import('../api/types').TGroupFare;
export function fareColumns({
  canWrite,
  busy,
  rows,
  selected,
  scope,
  setSelection,
  editable,
  downloading,
  download,
  onAction
}: {
  canWrite: boolean;
  busy: boolean;
  rows: Row[];
  selected: number[];
  scope: string;
  setSelection: (value: { scope: string; ids: number[] }) => void;
  editable: (row: Row, key: string, value: string | number) => ReactNode;
  downloading: number | 'active' | null;
  download: (id?: number) => Promise<void>;
  onAction: (action: FareAction) => void;
}): ApiDataColumn<Row>[] {
  return [
    {
      id: '0',
      header: (
        <>
          <Checkbox
            aria-label='Select all'
            checked={rows.length > 0 && selected.length === rows.length}
            indeterminate={selected.length > 0 && selected.length < rows.length}
            disabled={busy}
            onCheckedChange={(checked) =>
              setSelection({ scope, ids: checked ? rows.map((row) => row.id) : [] })
            }
          />
        </>
      ),
      hidden: !canWrite,
      width: 40,
      cell: (fare) => (
        <>
          <Checkbox
            aria-label={'Select fare ' + fare.id}
            checked={selected.includes(fare.id)}
            disabled={busy}
            onCheckedChange={(checked) =>
              setSelection({
                scope,
                ids: checked ? [...selected, fare.id] : selected.filter((id) => id !== fare.id)
              })
            }
          />
        </>
      )
    },
    { id: '1', header: 'ID', align: 'right', cell: (fare) => <>{fare.id}</> },
    {
      id: '2',
      header: 'Type',
      cell: (fare) => <>{types.find((type) => type.value === fare.type)?.label || fare.type}</>
    },
    { id: '3', header: 'Travel Date', cell: (fare) => <>{fare.travel_date || '-'}</> },
    { id: '4', header: 'Return Date', cell: (fare) => <>{fare.return_date || '-'}</> },
    {
      id: '5',
      header: 'Route',
      cell: (fare) => (
        <>
          {fare.origin} - {fare.destination}
        </>
      )
    },
    { id: '6', header: 'PNR', cell: (fare) => <>{editable(fare, 'pnr', fare.pnr || '')}</> },
    { id: '7', header: 'Air Code', cell: (fare) => <>{fare.carrier_code}</> },
    {
      id: '8',
      header: 'Meal',
      cell: (fare) => <>{fare.availability?.is_meal_provided ? 'True' : 'False'}</>
    },
    {
      id: '9',
      header: 'Status',
      cell: (fare) => (
        <>
          <span
            className={
              fare.is_active
                ? 'font-semibold text-green-800 dark:text-green-400'
                : 'font-semibold text-red-700 dark:text-red-400'
            }
          >
            {fare.is_active ? 'Active' : 'Inactive'}
          </span>
        </>
      )
    },
    { id: '10', header: 'Group Country', cell: (fare) => <>{fare.group_country_name}</> },
    {
      id: '11',
      header: 'Total',
      align: 'right',
      cell: (fare) => <>{editable(fare, 'total_seats', fare.availability?.total_seats ?? 0)}</>
    },
    {
      id: '12',
      header: 'Available',
      align: 'right',
      cell: (fare) => <>{fare.availability?.available_seats ?? 0}</>
    },
    {
      id: '13',
      header: 'Reserved',
      align: 'right',
      cell: (fare) => (
        <>{editable(fare, 'reserved_seats', fare.availability?.reserved_seats ?? 0)}</>
      )
    },
    {
      id: '14',
      header: 'Baggage',
      cell: (fare) => (
        <>
          {fare.availability?.baggage_weight ?? 0} {fare.availability?.baggage_unit}
        </>
      )
    },
    {
      id: '15',
      header: 'Hand',
      cell: (fare) => (
        <>
          {fare.availability?.hand_baggage_weight ?? 0} {fare.availability?.hand_baggage_unit}
        </>
      )
    },
    {
      id: '16',
      header: 'B2B Price',
      align: 'right',
      cell: (fare) => <>{editable(fare, 'b2b_price', fare.fare?.b2b_price ?? 0)}</>
    },
    {
      id: '17',
      header: 'Vendor Total',
      align: 'right',
      cell: (fare) => <>{money(fare.vendor_total_cost)}</>
    },
    { id: '18', header: 'Profit', align: 'right', cell: (fare) => <>{money(fare.profit)}</> },
    {
      id: '19',
      header: 'Action',
      cell: (fare) => (
        <>
          <div className='flex items-center gap-2'>
            <Button
              size='icon-xs'
              className='rounded bg-blue-600 text-white hover:bg-blue-700'
              title='Bookings'
              aria-label={'Bookings for fare ' + fare.id}
              render={
                <Link
                  aria-label='Open page'
                  href={'/dashboard/group-fare-booking-list/' + fare.id}
                />
              }
            >
              <Icons.book className='size-3.5' />
            </Button>
            {canWrite && (
              <Button
                size='icon-xs'
                className='rounded bg-green-600 text-white hover:bg-green-700'
                disabled={busy}
                title='Add Hold'
                aria-label={'Add hold for fare ' + fare.id}
                onClick={() => onAction({ kind: 'hold', fare })}
              >
                <Icons.hand className='size-3.5' />
              </Button>
            )}
            <LoadingButton
              size='icon-xs'
              className='rounded bg-blue-600 text-white hover:bg-blue-700'
              loading={downloading === fare.id}
              disabled={downloading !== null}
              title='Download report'
              aria-label={'Download report for fare ' + fare.id}
              onClick={() => void download(fare.id)}
            >
              <Icons.download className='size-3.5' />
            </LoadingButton>
            {canWrite && (
              <>
                <Button
                  size='icon-xs'
                  className='rounded bg-indigo-800 text-white hover:bg-indigo-900'
                  title='Clone'
                  aria-label={'Clone fare ' + fare.id}
                  disabled={busy}
                  onClick={() => onAction({ kind: 'clone', fare })}
                >
                  <Icons.copy className='size-3.5' />
                </Button>
                <Button
                  size='icon-xs'
                  className='rounded bg-blue-600 text-white hover:bg-blue-700'
                  title='Edit'
                  aria-label={'Edit fare ' + fare.id}
                  render={
                    <Link
                      aria-label='Open page'
                      href={'/dashboard/edit-group-fare?id=' + fare.id}
                    />
                  }
                >
                  <Icons.edit className='size-3.5' />
                </Button>
              </>
            )}
          </div>
        </>
      )
    }
  ];
}
