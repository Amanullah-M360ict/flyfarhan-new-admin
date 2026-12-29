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
import { depositQueries } from '../api/queries';
import { validDepositDateRange } from '../api/list-params';
import { downloadDepositReport } from '../api/service';
import type { DepositRequest } from '../api/types';
import { depositDefaults, depositFilters } from './deposit-list-config';
import { depositColumns } from './deposit-columns';
import { DepositReviewDialog } from './deposit-review-dialog';
import { DepositFilePreview } from './deposit-file-preview';
export function DepositRequestList() {
  const { profile, profileQuery, status } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (item) => item.permission_name === 'Account & Deposits - Deposit Request'
  );
  const canRead = permission?.read === 1,
    canWrite = permission?.write === 1;
  const state = useApiListState(depositDefaults, {
    pageSizes: [15, 20, 30, 50, 100],
    defaultPageSize: 15
  });
  const validRange = validDepositDateRange(state.filters.start_date, state.filters.end_date);
  const query = useQuery({
    ...depositQueries.list({ ...state.filters, skip: state.skip, limit: state.pageSize }),
    enabled: canRead && validRange
  });
  const [review, setReview] = useState<DepositRequest | null>(null),
    [attachment, setAttachment] = useState<DepositRequest | null>(null),
    [downloading, setDownloading] = useState(false);
  const downloadBusy = useRef(false);
  const download = async () => {
    if (downloadBusy.current || !canRead) return;
    downloadBusy.current = true;
    setDownloading(true);
    try {
      await downloadDepositReport(state.filters);
      toast.success('Deposit report downloaded');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Report download failed');
    } finally {
      downloadBusy.current = false;
      setDownloading(false);
    }
  };
  const loading = status === 'loading' || profileQuery.isPending;
  return (
    <PageContainer
      pageTitle='Deposit requests'
      pageDescription='Review agency deposits, receipts and account transfers.'
      isLoading={loading}
      access={loading || profileQuery.isError || canRead}
    >
      {profileQuery.isError ? (
        <Button size='sm' variant='outline' onClick={() => void profileQuery.refetch()}>
          Retry permissions
        </Button>
      ) : (
        <ApiDataList
          query={query}
          state={state}
          enabled={validRange}
          disabledMessage='Choose a valid date range: start date must not follow end date.'
          columns={depositColumns({
            canWrite,
            disabled: query.isPlaceholderData,
            onReview: setReview,
            onFile: setAttachment
          })}
          filterConfig={depositFilters(state.filters)}
          label='requests'
          caption='Deposit requests'
          filterFooterActions={
            <div className='flex w-full flex-wrap items-center justify-between gap-2'>
              <p className='text-xs text-muted-foreground'>
                Excel report uses the date range and deposited account. Empty dates use today.
              </p>
              <LoadingButton
                type='button'
                size='sm'
                variant='outline'
                loading={downloading}
                disabled={!validRange}
                onClick={() => void download()}
              >
                <Icons.download className='size-3.5' />
                Download report
              </LoadingButton>
            </div>
          }
        />
      )}
      {canRead && canWrite && review && (
        <DepositReviewDialog key={review.id} request={review} onClose={() => setReview(null)} />
      )}
      {canRead && attachment?.file && (
        <DepositFilePreview
          key={attachment.file}
          id={attachment.id}
          path={attachment.file}
          onClose={() => setAttachment(null)}
        />
      )}
    </PageContainer>
  );
}
