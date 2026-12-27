'use client';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { requestApi, requestKey } from '../api/service';
import type { TRefundReissue } from '../api/types';
import { RequestDetails } from './request-details';
export function DetailsPage({ id }: { id: number }) {
  const { profile, profileQuery } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Refund Reissue Void'
  );
  const query = useQuery({
    queryKey: [...requestKey, 'detail', id],
    enabled: permission?.read === 1,
    queryFn: ({ signal }) =>
      requestApi<TRefundReissue[]>('?id=' + id + '&skip=0&limit=1', { signal })
  });
  const request = query.data?.data?.find((r) => r.id === id);
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry loading permissions</Button>
      </PageContainer>
    );
  if (profileQuery.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  if (permission?.read !== 1) return <PageContainer access={false}>{null}</PageContainer>;
  if (query.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  return (
    <PageContainer
      pageTitle={
        request
          ? request.request_type.charAt(0) +
            request.request_type.slice(1).toLowerCase() +
            ' request #' +
            request.id
          : 'Request details'
      }
      pageDescription={
        request
          ? request.booked_by +
            ' | ' +
            (request.booking?.pnr || '') +
            ' | ' +
            (request.booking?.route || '')
          : undefined
      }
      pageHeaderAction={
        <div className='flex items-center gap-2'>
          {request && (
            <Badge variant={request.status === 'REJECTED' ? 'destructive' : 'outline'}>
              {request.status}
            </Badge>
          )}
          <Link
            href='/dashboard/refund-reissue-void'
            className='inline-flex h-8 items-center rounded-md border px-3 text-sm hover:bg-accent'
          >
            Back to requests
          </Link>
          <Button
            size='sm'
            variant='outline'
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            Refresh
          </Button>
        </div>
      }
    >
      {query.isError ? (
        <div className='space-y-3'>
          <p className='text-destructive'>{query.error.message}</p>
          <Button onClick={() => void query.refetch()}>Retry</Button>
        </div>
      ) : !request ? (
        <p>Request not found.</p>
      ) : (
        <div className='space-y-3'>
          <RequestDetails
            key={id}
            request={request}
            canWrite={permission.write === 1}
            adminId={profile?.id}
          />
        </div>
      )}
    </PageContainer>
  );
}
