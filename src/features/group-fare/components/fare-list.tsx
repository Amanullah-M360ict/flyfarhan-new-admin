'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { parseAsInteger, parseAsString, useQueryStates } from 'nuqs';
import { toast } from 'sonner';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell
} from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { FilterSelect } from './filter-controls';
import { FareFiltersPanel, type FareFilterValues } from './fare-filters';
import { Icons } from '@/components/icons';
import { FareEditableCell } from './fare-editable-cell';
import { FareActionDialog, type FareAction } from './fare-actions';
import { useFareAccess } from '../hooks/use-fare-access';
import { fareListQuery, invalidateFares } from '../api/queries';
import { groupFareRequest, downloadFareReport } from '../api/service';
import type { TGroupFare } from '../api/types';
const money = (value: unknown) =>
  Number(value ?? 0).toLocaleString('en-BD', { maximumFractionDigits: 2 });
const types = [
  { value: 'all', label: 'All types' },
  { value: 'ONE_WAY', label: 'One way' },
  { value: 'ROUND_TRIP', label: 'Round trip' },
  { value: 'MULTI_CITY', label: 'Multi city' }
];
export function FareList() {
  const access = useFareAccess(),
    client = useQueryClient();
  const [params, setParams] = useQueryStates(
    {
      page: parseAsInteger.withDefault(1),
      limit: parseAsInteger.withDefault(20),
      type: parseAsString.withDefault(''),
      origin: parseAsString.withDefault(''),
      destination: parseAsString.withDefault(''),
      status: parseAsString.withDefault('true'),
      from_date: parseAsString.withDefault(''),
      before_date: parseAsString.withDefault('')
    },
    { shallow: true, history: 'replace' }
  );
  const filters = {
    ...params,
    page: Math.max(1, params.page),
    limit: [20, 50, 100].includes(params.limit) ? params.limit : 20,
    type: params.type === 'all' ? '' : params.type
  };
  const query = useQuery({
    ...fareListQuery(filters),
    enabled: access.canRead,
    placeholderData: keepPreviousData
  });
  const rows = query.data?.data ?? [],
    total = query.data?.total ?? rows.length;
  const scope = JSON.stringify(filters);
  const [selection, setSelection] = useState<{ scope: string; ids: number[] }>({
    scope: '',
    ids: []
  });
  const selected = selection.scope === scope ? selection.ids : [];
  const [action, setAction] = useState<FareAction | null>(null);
  const [bulk, setBulk] = useState<{ active: boolean; ids: number[] } | null>(null);
  const [downloading, setDownloading] = useState<number | 'active' | null>(null);
  const mutation = useMutation({
    mutationFn: ({ active, ids }: { active: boolean; ids: number[] }) => {
      if (!access.canWrite || !ids.length) throw new Error('Select group fares to update');
      return groupFareRequest('', {
        method: 'PATCH',
        body: JSON.stringify(ids.map((id) => ({ id, is_active: active })))
      });
    },
    onSuccess: async (result) => {
      toast.success(result.message || 'Group fares updated');
      setBulk(null);
      setSelection({ scope, ids: [] });
      await invalidateFares(client);
    },
    onError: (error) => toast.error(error.message)
  });
  const download = async (id?: number) => {
    if (downloading !== null) return;
    setDownloading(id ?? 'active');
    try {
      await downloadFareReport(id);
      toast.success('Report downloaded');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Download failed');
    } finally {
      setDownloading(null);
    }
  };
  const busy = query.isPlaceholderData || mutation.isPending;
  const selectedActive = rows
    .filter((row) => selected.includes(row.id) && row.is_active)
    .map((row) => row.id);
  const selectedInactive = rows
    .filter((row) => selected.includes(row.id) && !row.is_active)
    .map((row) => row.id);
  const editable = (fare: TGroupFare, field: string, value: string | number) => (
    <FareEditableCell
      id={fare.id}
      field={field}
      value={value}
      canWrite={access.canWrite}
      disabled={busy}
    />
  );
  const headers = [
    'ID',
    'Type',
    'Travel Date',
    'Return Date',
    'Route',
    'PNR',
    'Air Code',
    'Meal',
    'Status',
    'Group Country',
    'Total',
    'Available',
    'Reserved',
    'Baggage',
    'Hand',
    'B2B Price',
    'Vendor Total',
    'Profit',
    'Action'
  ];
  return (
    <PageContainer
      pageTitle='Group Fare List'
      pageDescription='Manage Group Fare List'
      isLoading={access.loading}
      access={access.loading || access.canRead}
      pageHeaderAction={
        access.canCreate ? (
          <Button render={<Link href='/dashboard/group-fare-add' />}>
            <Icons.add className='size-4' />
            Add New Group Fare
          </Button>
        ) : undefined
      }
    >
      <div className='space-y-4'>
        <FareFiltersPanel
          key={JSON.stringify([
            params.type,
            params.status,
            params.origin,
            params.destination,
            params.from_date,
            params.before_date
          ])}
          filters={{
            type: params.type,
            status: params.status || 'all',
            origin: params.origin,
            destination: params.destination,
            from_date: params.from_date,
            before_date: params.before_date
          }}
          disabled={mutation.isPending}
          onChange={(patch: Partial<FareFilterValues>) => {
            const next = { ...params, ...patch };
            if (next.from_date && next.before_date && next.from_date > next.before_date) {
              toast.error('From date must not be after before date');
              return;
            }
            setSelection({ scope: '', ids: [] });
            void setParams({ ...patch, page: 1 });
          }}
          onClear={() => {
            setSelection({ scope: '', ids: [] });
            void setParams({
              type: '',
              origin: '',
              destination: '',
              status: 'all',
              from_date: '',
              before_date: '',
              page: 1
            });
          }}
        >
          <LoadingButton
            size='sm'
            className='rounded-md bg-emerald-600 text-white hover:bg-emerald-700'
            loading={downloading === 'active'}
            disabled={downloading !== null}
            onClick={() => void download()}
          >
            <Icons.download className='size-4' />
            Download Active Report
          </LoadingButton>
          {access.canWrite && (
            <>
              <Button
                size='sm'
                variant='secondary'
                className='rounded-md'
                disabled={!selectedActive.length || query.isFetching || mutation.isPending}
                onClick={() => setBulk({ active: false, ids: selectedActive })}
              >
                Bulk Disable ({selectedActive.length})
              </Button>
              <Button
                size='sm'
                className='rounded-md'
                disabled={!selectedInactive.length || query.isFetching || mutation.isPending}
                onClick={() => setBulk({ active: true, ids: selectedInactive })}
              >
                Bulk Enable ({selectedInactive.length})
              </Button>
            </>
          )}
        </FareFiltersPanel>
        {query.isError && (
          <div
            role='alert'
            className='flex items-center gap-3 rounded-md border border-destructive/30 p-3 text-sm text-destructive'
          >
            {query.error.message}
            <Button size='sm' variant='outline' onClick={() => void query.refetch()}>
              Retry
            </Button>
          </div>
        )}
        <div className='rounded-md border bg-card' aria-busy={query.isFetching}>
          <Table className='w-full text-sm [&_td]:px-3 [&_td]:py-3 [&_th]:px-3'>
            <TableHeader className='bg-muted/40'>
              <TableRow>
                {access.canWrite && (
                  <TableHead className='w-10'>
                    <Checkbox
                      aria-label='Select all'
                      checked={rows.length > 0 && selected.length === rows.length}
                      indeterminate={selected.length > 0 && selected.length < rows.length}
                      disabled={busy}
                      onCheckedChange={(checked) =>
                        setSelection({ scope, ids: checked ? rows.map((row) => row.id) : [] })
                      }
                    />
                  </TableHead>
                )}
                {headers.map((header) => (
                  <TableHead key={header}>{header}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.isPending ? (
                <TableRow>
                  <TableCell
                    colSpan={access.canWrite ? 20 : 19}
                    className='h-24 text-center text-muted-foreground'
                  >
                    Loading group fares...
                  </TableCell>
                </TableRow>
              ) : !rows.length ? (
                <TableRow>
                  <TableCell
                    colSpan={access.canWrite ? 20 : 19}
                    className='h-24 text-center text-muted-foreground'
                  >
                    No results.
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((fare) => (
                  <TableRow key={fare.id}>
                    {access.canWrite && (
                      <TableCell>
                        <Checkbox
                          aria-label={'Select fare ' + fare.id}
                          checked={selected.includes(fare.id)}
                          disabled={busy}
                          onCheckedChange={(checked) =>
                            setSelection({
                              scope,
                              ids: checked
                                ? [...selected, fare.id]
                                : selected.filter((id) => id !== fare.id)
                            })
                          }
                        />
                      </TableCell>
                    )}
                    <TableCell>{fare.id}</TableCell>
                    <TableCell>
                      {types.find((type) => type.value === fare.type)?.label || fare.type}
                    </TableCell>
                    <TableCell>{fare.travel_date || '-'}</TableCell>
                    <TableCell>{fare.return_date || '-'}</TableCell>
                    <TableCell>
                      {fare.origin} - {fare.destination}
                    </TableCell>
                    <TableCell>{editable(fare, 'pnr', fare.pnr || '')}</TableCell>
                    <TableCell>{fare.carrier_code}</TableCell>
                    <TableCell>{fare.availability?.is_meal_provided ? 'True' : 'False'}</TableCell>
                    <TableCell>
                      <span
                        className={
                          fare.is_active
                            ? 'font-semibold text-green-800 dark:text-green-400'
                            : 'font-semibold text-red-700 dark:text-red-400'
                        }
                      >
                        {fare.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell>{fare.group_country_name}</TableCell>
                    <TableCell>
                      {editable(fare, 'total_seats', fare.availability?.total_seats ?? 0)}
                    </TableCell>
                    <TableCell>{fare.availability?.available_seats ?? 0}</TableCell>
                    <TableCell>
                      {editable(fare, 'reserved_seats', fare.availability?.reserved_seats ?? 0)}
                    </TableCell>
                    <TableCell>
                      {fare.availability?.baggage_weight ?? 0} {fare.availability?.baggage_unit}
                    </TableCell>
                    <TableCell>
                      {fare.availability?.hand_baggage_weight ?? 0}{' '}
                      {fare.availability?.hand_baggage_unit}
                    </TableCell>
                    <TableCell>{editable(fare, 'b2b_price', fare.fare?.b2b_price ?? 0)}</TableCell>
                    <TableCell>{money(fare.vendor_total_cost)}</TableCell>
                    <TableCell>{money(fare.profit)}</TableCell>
                    <TableCell>
                      <div className='flex items-center gap-2'>
                        <Button
                          size='icon-xs'
                          className='rounded bg-blue-600 text-white hover:bg-blue-700'
                          title='Bookings'
                          aria-label={'Bookings for fare ' + fare.id}
                          render={<Link href={'/dashboard/group-fare-booking-list/' + fare.id} />}
                        >
                          <Icons.book className='size-3.5' />
                        </Button>
                        {access.canWrite && (
                          <Button
                            size='icon-xs'
                            className='rounded bg-green-600 text-white hover:bg-green-700'
                            disabled={busy}
                            title='Add Hold'
                            aria-label={'Add hold for fare ' + fare.id}
                            onClick={() => setAction({ kind: 'hold', fare })}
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
                        {access.canWrite && (
                          <>
                            <Button
                              size='icon-xs'
                              className='rounded bg-indigo-800 text-white hover:bg-indigo-900'
                              title='Clone'
                              aria-label={'Clone fare ' + fare.id}
                              disabled={busy}
                              onClick={() => setAction({ kind: 'clone', fare })}
                            >
                              <Icons.copy className='size-3.5' />
                            </Button>
                            <Button
                              size='icon-xs'
                              className='rounded bg-blue-600 text-white hover:bg-blue-700'
                              title='Edit'
                              aria-label={'Edit fare ' + fare.id}
                              render={<Link href={'/dashboard/edit-group-fare?id=' + fare.id} />}
                            >
                              <Icons.edit className='size-3.5' />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <div className='flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground'>
          <span>
            {selected.length} of {total} row(s) selected.{query.isFetching ? ' Updating...' : ''}
          </span>
          <div className='flex flex-wrap items-center gap-3'>
            <span>Rows per page</span>
            <div className='w-20'>
              <FilterSelect
                label='Rows per page'
                value={String(filters.limit)}
                options={[20, 50, 100].map((value) => ({
                  value: String(value),
                  label: String(value)
                }))}
                onChange={(value) => {
                  if (!mutation.isPending) void setParams({ limit: Number(value), page: 1 });
                }}
              />
            </div>
            <span>
              Page {filters.page} of {Math.max(1, Math.ceil(total / filters.limit))}
            </span>
            <Button
              size='sm'
              variant='outline'
              disabled={filters.page <= 1 || query.isFetching || mutation.isPending}
              onClick={() => void setParams({ page: filters.page - 1 })}
            >
              Previous
            </Button>
            <Button
              size='sm'
              variant='outline'
              disabled={
                filters.page * filters.limit >= total || query.isFetching || mutation.isPending
              }
              onClick={() => void setParams({ page: filters.page + 1 })}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
      {action && (
        <FareActionDialog
          key={action.kind + action.fare.id}
          action={action}
          onClose={() => setAction(null)}
        />
      )}
      <Dialog
        open={bulk !== null}
        onOpenChange={(open) => {
          if (!open && !mutation.isPending) setBulk(null);
        }}
      >
        <DialogContent className='sm:max-w-[420px]'>
          <DialogHeader>
            <DialogTitle>{bulk?.active ? 'Enable' : 'Disable'} selected fares?</DialogTitle>
          </DialogHeader>
          <p className='text-sm text-muted-foreground'>
            This will update {bulk?.ids.length ?? 0} selected group fares.
          </p>
          <div className='flex justify-end gap-2'>
            <Button
              size='sm'
              variant='outline'
              disabled={mutation.isPending}
              onClick={() => setBulk(null)}
            >
              Cancel
            </Button>
            <LoadingButton
              size='sm'
              variant={bulk?.active ? 'default' : 'destructive'}
              loading={mutation.isPending}
              onClick={() => {
                if (bulk) mutation.mutate(bulk);
              }}
            >
              Confirm
            </LoadingButton>
          </div>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
