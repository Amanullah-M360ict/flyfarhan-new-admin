'use client';
import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Icons } from '@/components/icons';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { dhakaDate } from '@/features/overview/utils/format';
import { salesQueries } from '../api/queries';
import { salesFilterDefaults, validSalesDateRange } from '../api/list-params';
import { downloadSalesReport, getSalesReport, getGroupFareSalesReport } from '../api/service';
import { salesFilters } from './sales-list-config';
import { salesColumns } from './sales-columns';
import { SalesSummary } from './sales-summary';
import { useSearchParams } from 'next/navigation';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { replaceListSearch } from '@/components/data-table/list-navigation';
import type { ApiDataColumn } from '@/components/data-table/api-data-table';
import type { SalesReportKind, SalesListParams, SalesReportResponse } from '../api/types';
import { groupSalesColumns } from './group-sales-columns';
export function B2BSalesReport() {
  const { profile, profileQuery, status } = useAdmin();
  const params = useSearchParams();
  const canRead = (name: string) =>
    profile?.permissions.permissions.some((p) => p.permission_name === name && p.read === 1) ===
    true;
  const b2b = canRead('Reports - B2B Sales Report'),
    group = canRead('Reports - Group Fare Sales Report');
  const kind: SalesReportKind =
    params.get('report') === 'group-fare' || (!b2b && group) ? 'group-fare' : 'b2b';
  const loading = status === 'loading' || profileQuery.isPending;
  return (
    <PageContainer
      pageTitle={kind === 'b2b' ? 'B2B Sales Report' : 'Group Fare Sales Report'}
      pageDescription='Sales, vendor costs, profit and outstanding invoices.'
      isLoading={loading}
      access={loading || profileQuery.isError || b2b || group}
    >
      {profileQuery.isError ? (
        <Button variant='outline' size='sm' onClick={() => void profileQuery.refetch()}>
          Retry permissions
        </Button>
      ) : (
        <div className='space-y-3'>
          <Tabs
            value={kind}
            onValueChange={(value) => {
              if ((value !== 'b2b' || !b2b) && (value !== 'group-fare' || !group)) return;
              const next = new URLSearchParams(window.location.search);
              next.set('report', String(value));
              next.delete('page');
              replaceListSearch(window, next.toString());
            }}
          >
            <TabsList aria-label='Sales report type'>
              <TabsTrigger value='b2b' disabled={!b2b}>
                B2B Sales Report
              </TabsTrigger>
              <TabsTrigger value='group-fare' disabled={!group}>
                Group Fare Sales Report
              </TabsTrigger>
            </TabsList>
            <TabsContent value={kind}>
              {kind === 'b2b' && b2b ? (
                <SalesReportPanel
                  key='b2b'
                  kind='b2b'
                  columns={salesColumns}
                  getReport={getSalesReport}
                />
              ) : kind === 'group-fare' && group ? (
                <SalesReportPanel
                  key='group-fare'
                  kind='group-fare'
                  columns={groupSalesColumns}
                  getReport={getGroupFareSalesReport}
                />
              ) : (
                <p className='text-sm text-muted-foreground'>
                  You do not have access to this report.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </div>
      )}
    </PageContainer>
  );
}
function SalesReportPanel<T extends { booking_id: number }>({
  kind,
  columns,
  getReport
}: {
  kind: SalesReportKind;
  columns: ApiDataColumn<T>[];
  getReport: (filters: SalesListParams, signal?: AbortSignal) => Promise<SalesReportResponse<T>>;
}) {
  const group = kind === 'group-fare';
  const state = useApiListState(salesFilterDefaults(dhakaDate()), {
    pageSizes: [15, 20, 30, 50, 100],
    defaultPageSize: 15
  });
  const validRange = validSalesDateRange(state.filters.start_date, state.filters.end_date);
  const filters = { ...state.filters, skip: state.skip, limit: state.pageSize };
  const query = useQuery({
    ...salesQueries.report(filters, kind, getReport),
    enabled: validRange
  });
  const providers = useQuery({ ...salesQueries.providers(), enabled: true });
  const data = query.data?.data;
  const visibleQuery = {
    ...query,
    data: data ? { data: data.sales, total: data.total_sales } : undefined
  };
  const [downloading, setDownloading] = useState(false),
    downloadBusy = useRef(false);
  const download = async () => {
    if (downloadBusy.current || !validRange) return;
    downloadBusy.current = true;
    setDownloading(true);
    try {
      await downloadSalesReport(filters);
      toast.success('Sales report downloaded');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Report download failed');
    } finally {
      downloadBusy.current = false;
      setDownloading(false);
    }
  };
  return (
    <div className='space-y-3'>
      <SalesSummary
        group={group}
        data={query.isError || !validRange ? undefined : data}
        loading={query.isPending || query.isPlaceholderData}
      />
      {providers.isError && (
        <div role='alert' className='flex flex-wrap items-center gap-2 text-xs text-destructive'>
          <span>API providers could not be loaded.</span>
          <Button size='xs' variant='outline' onClick={() => void providers.refetch()}>
            Retry providers
          </Button>
        </div>
      )}
      <ApiDataList
        query={visibleQuery}
        state={state}
        enabled={validRange}
        disabledMessage='Choose a valid start and end date for the report.'
        columns={columns}
        filterConfig={salesFilters(
          state.filters,
          providers.data?.data ?? [],
          providers.isPending,
          group
        )}
        label='bookings'
        caption={group ? 'Group fare sales report' : 'B2B sales report'}
        getRowId={(row) => row.booking_id}
        emptyMessage='No sales match these filters.'
        filterActions={
          group ? undefined : (
            <LoadingButton
              type='button'
              size='sm'
              variant='outline'
              loading={downloading}
              disabled={!validRange}
              onClick={() => void download()}
            >
              <Icons.download className='size-3.5' />
              Download Excel
            </LoadingButton>
          )
        }
      />
    </div>
  );
}
