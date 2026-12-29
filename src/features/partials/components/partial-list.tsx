'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { dhakaDate } from '@/features/overview/utils/format';
import { partialQueries } from '../api/queries';
import { partialDefaults, validPartialDateRange } from '../api/list-params';
import type { PartialPayment } from '../api/types';
import { partialMoney } from '../utils';
import { partialFilters } from './partial-list-config';
import { partialColumns } from './partial-columns';
import { PartialPaymentSheet } from './partial-payment-sheet';
import { ExpirePartialDialog } from './expire-partial-dialog';
export function PartialList() {
  const { profile, profileQuery, status } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (item) => item.permission_name === 'Partial Ledger'
  );
  const canRead = permission?.read === 1,
    canWrite = permission?.write === 1;
  const state = useApiListState(partialDefaults, {
    pageSizes: [10, 15, 20, 30, 50, 100],
    defaultPageSize: 10
  });
  const validRange = validPartialDateRange(
    state.filters.last_date_from,
    state.filters.last_date_to
  );
  const query = useQuery({
    ...partialQueries.list({
      ...state.filters,
      skip: state.skip,
      limit: state.pageSize
    }),
    enabled: canRead && validRange
  });
  const [selected, setSelected] = useState<PartialPayment | null>(null),
    [paymentInvoice, setPaymentInvoice] = useState<PartialPayment | null>(null),
    [paymentOpen, setPaymentOpen] = useState(false);
  const loading = status === 'loading' || profileQuery.isPending;
  return (
    <PageContainer
      pageTitle='Partial ledger'
      pageDescription='Track partial payments and upcoming settlement deadlines.'
      isLoading={loading}
      access={loading || profileQuery.isError || canRead}
      pageHeaderAction={
        canRead ? (
          <div className='rounded-lg border border-primary/15 bg-primary/30 px-3 py-2'>
            <p className='text-xs text-muted-foreground'>Total outstanding</p>
            <p className='mt-0.5 text-base font-semibold tabular-nums' aria-live='polite'>
              {query.isFetching || query.isPending || !validRange || query.isError
                ? '-'
                : partialMoney(query.data?.total_due)}
            </p>
          </div>
        ) : undefined
      }
    >
      {profileQuery.isError ? (
        <Button
          type='button'
          size='sm'
          variant='outline'
          onClick={() => void profileQuery.refetch()}
        >
          Retry permissions
        </Button>
      ) : (
        <ApiDataList
          query={query}
          state={state}
          enabled={validRange}
          disabledMessage='Choose a valid settlement date range.'
          columns={partialColumns({
            canWrite,
            disabled: query.isPlaceholderData,
            onExpire: setSelected,
            onPayments: (invoice) => {
              setPaymentInvoice(invoice);
              setPaymentOpen(true);
            }
          })}
          filterConfig={partialFilters(state, dhakaDate())}
          label='invoices'
          caption='Partial ledger'
          emptyMessage='No partial payment invoices match these filters.'
        />
      )}
      {canRead && (
        <PartialPaymentSheet
          invoice={
            paymentInvoice
              ? (query.data?.data?.find((row) => row.id === paymentInvoice.id) ?? paymentInvoice)
              : null
          }
          open={paymentOpen}
          onOpenChange={setPaymentOpen}
        />
      )}
      {canRead && canWrite && selected && (
        <ExpirePartialDialog
          key={selected.id}
          invoice={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </PageContainer>
  );
}
