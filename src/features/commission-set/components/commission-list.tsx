'use client';
import { lazy, Suspense, useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { ApiDataTable } from '@/components/data-table/api-data-table';
import { Input } from '@/components/ui/input';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { commissionQueries } from '../api/queries';
import { useCommissionAccess } from '../hooks/use-commission-access';
import type { Vendor } from '../api/types';
import { localRows } from '../utils';
import { setColumns, vendorColumns } from './list-columns';
import { BalanceCards } from './balance-cards';
const CreateSetDialog = lazy(() =>
  import('./create-set-dialog').then((m) => ({ default: m.CreateSetDialog }))
);
const VendorDialog = lazy(() =>
  import('./vendor-dialog').then((m) => ({ default: m.VendorDialog }))
);
export function CommissionList({ create = false }: { create?: boolean }) {
  const access = useCommissionAccess(),
    state = useApiListState({ filter: '' }, { defaultPageSize: 15, pageSizes: [15, 20, 50, 100] });
  const query = useQuery({ ...commissionQueries.sets(), enabled: access.canRead }),
    vendors = useQuery({ ...commissionQueries.vendors(), enabled: access.canRead });
  const page = useMemo(
    () =>
      localRows(
        query.data?.data ?? [],
        state.filters.filter,
        state.page,
        state.pageSize,
        (row) => row.name
      ),
    [query.data?.data, state.filters.filter, state.page, state.pageSize]
  );
  const [creating, setCreating] = useState(create),
    [vendor, setVendor] = useState<Vendor | 'new' | null>(null),
    [search, setSearch] = useState('');
  return (
    <PageContainer
      pageTitle='Commission sets'
      pageDescription='Vendor codes, balances and commission rules.'
      isLoading={access.loading}
      access={access.loading || access.profileQuery.isError || access.canRead}
      pageHeaderAction={
        access.canRead && access.canWrite ? (
          <Button
            size='sm'
            disabled={vendors.isPending || vendors.isError}
            onClick={() => setCreating(true)}
          >
            New commission set
          </Button>
        ) : undefined
      }
    >
      {access.profileQuery.isError ? (
        <Button variant='outline' size='sm' onClick={() => void access.profileQuery.refetch()}>
          Retry permissions
        </Button>
      ) : (
        access.canRead && (
          <div className='grid min-w-0 gap-3 xl:grid-cols-[minmax(260px,1fr)_minmax(0,3fr)]'>
            <aside className='space-y-3'>
              <section className='space-y-2 rounded-xl border p-3'>
                <div className='flex items-center justify-between gap-2'>
                  <h2 className='text-sm font-medium'>
                    Vendors ({vendors.data?.data?.length ?? 0})
                  </h2>
                  {access.canWrite && (
                    <Button size='xs' variant='outline' onClick={() => setVendor('new')}>
                      Add vendor
                    </Button>
                  )}
                </div>
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label='Search vendors'
                  placeholder='Search vendor or code...'
                  className='h-7 text-xs'
                />
                <div className='max-h-80 overflow-auto'>
                  <ApiDataTable
                    data={(vendors.data?.data ?? []).filter((v) =>
                      (v.api + ' ' + (v.vendor_code ?? ''))
                        .toLowerCase()
                        .includes(search.trim().toLowerCase())
                    )}
                    columns={vendorColumns(access.canWrite, setVendor)}
                    isLoading={vendors.isPending}
                    isFetching={vendors.isFetching}
                    error={vendors.isError ? vendors.error.message : undefined}
                    onRetry={() => void vendors.refetch()}
                    caption='Vendors'
                  />
                </div>
                <Button
                  variant='ghost'
                  size='xs'
                  disabled={vendors.isFetching}
                  onClick={() => void vendors.refetch()}
                >
                  Refresh vendors
                </Button>
              </section>
              <BalanceCards />
            </aside>
            <div className='min-w-0'>
              <ApiDataList
                query={{ ...query, data: page }}
                state={{ ...state, page: page.page }}
                columns={setColumns}
                filterConfig={[
                  {
                    key: 'filter',
                    type: 'search',
                    label: 'Set name',
                    placeholder: 'Search commission set...',
                    debounceMs: 300,
                    hideLabel: true
                  }
                ]}
                label='sets'
                caption='Commission sets'
                getRowId={(row) => row.id}
              />
            </div>
          </div>
        )
      )}
      <Suspense fallback={<p role='status'>Opening form...</p>}>
        {access.canRead && access.canWrite && creating && vendors.data?.data && (
          <CreateSetDialog vendors={vendors.data.data} onClose={() => setCreating(false)} />
        )}{' '}
        {access.canRead && access.canWrite && vendor && (
          <VendorDialog
            vendor={vendor === 'new' ? undefined : vendor}
            onClose={() => setVendor(null)}
          />
        )}
      </Suspense>
    </PageContainer>
  );
}
