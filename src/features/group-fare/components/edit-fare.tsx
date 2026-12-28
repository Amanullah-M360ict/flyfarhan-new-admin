'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { useFareAccess } from '../hooks/use-fare-access';
import { fareDetailQuery } from '../api/queries';
import { buildFareDefaults } from '../form-values';
import { GroupFareForm } from './group-fare-form';
export function EditFare() {
  const id = Number(useSearchParams().get('id'));
  const access = useFareAccess();
  const query = useQuery({
    ...fareDetailQuery(id),
    enabled: access.canWrite && Number.isSafeInteger(id) && id > 0
  });
  if (query.data?.data && access.canWrite)
    return (
      <GroupFareForm key={id} fareId={id} initialValues={buildFareDefaults(query.data.data)} />
    );
  return (
    <PageContainer
      pageTitle='Edit group fare'
      isLoading={access.loading || (access.canWrite && query.isFetching)}
      access={access.loading || access.canWrite}
    >
      <p role='alert' className='text-sm text-destructive'>
        {query.error?.message || 'Group fare not found.'}
      </p>
      <div className='mt-3 flex gap-2'>
        <Button size='sm' variant='outline' onClick={() => void query.refetch()}>
          Retry
        </Button>
        <Button
          size='sm'
          variant='outline'
          render={
            <Link aria-label='View group fares' href='/dashboard/group-fare-list?status=true' />
          }
        >
          Back to group fares
        </Button>
      </div>
    </PageContainer>
  );
}
