'use client';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { SupportMessenger } from './support-messenger';
export function BookingSupportPage() {
  const { profile, profileQuery, status } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'Booking Support'
  );
  const canRead = permission?.read === 1,
    loading = status === 'loading' || profileQuery.isPending;
  return (
    <PageContainer
      pageTitle='Booking support'
      pageDescription='Booking conversations, ticket context and agency replies.'
      isLoading={loading}
      access={loading || profileQuery.isError || canRead}
    >
      {profileQuery.isError ? (
        <Button variant='outline' size='sm' onClick={() => void profileQuery.refetch()}>
          Retry permissions
        </Button>
      ) : canRead ? (
        <SupportMessenger canWrite={permission?.write === 1} />
      ) : null}
    </PageContainer>
  );
}
