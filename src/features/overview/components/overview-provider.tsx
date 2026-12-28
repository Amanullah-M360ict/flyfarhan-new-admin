'use client';

import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { dashboardQuery, agencyRequestsQuery, agencyBalancesQuery } from '../api/queries';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

function useOverviewQueries(email: string, enabled: boolean) {
  const dashboard = useQuery({ ...dashboardQuery(email), enabled });
  const requests = useQuery({ ...agencyRequestsQuery(email), enabled });
  const balances = useQuery({ ...agencyBalancesQuery(email), enabled });
  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && enabled && dashboard.data !== undefined) {
      // oxlint-disable-next-line no-console -- Browser data logging explicitly requested for overview debugging.
      console.log('[Overview] Dashboard data:', dashboard.data);
    }
  }, [enabled, dashboard.data]);

  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && enabled && requests.data !== undefined) {
      // oxlint-disable-next-line no-console -- Browser data logging explicitly requested for overview debugging.
      console.log('[Overview] Agency requests:', requests.data);
    }
  }, [enabled, requests.data]);

  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && enabled && balances.data !== undefined) {
      // oxlint-disable-next-line no-console -- Browser data logging explicitly requested for overview debugging.
      console.log('[Overview] Agency balances:', balances.data);
    }
  }, [enabled, balances.data]);

  return { dashboard, requests, balances };
}

const OverviewContext = createContext<ReturnType<typeof useOverviewQueries> | null>(null);

export function useOverviewData() {
  const context = useContext(OverviewContext);
  if (!context) throw new Error('Overview data must be used inside its provider');
  return context;
}

export function OverviewProvider({ children }: { children: ReactNode }) {
  const { profile, profileQuery } = useAdmin();
  const allowed =
    profile?.permissions?.permissions?.some(
      (permission) => permission.permission_name === 'Dashboard' && permission.read === 1
    ) === true;
  const queries = useOverviewQueries(profile?.email || '', allowed && !!profile?.email);

  if (profileQuery.isPending)
    return (
      <div role='status' className='flex items-center gap-2 p-6'>
        <Spinner />
        Loading dashboard...
      </div>
    );
  if (!profile || profileQuery.isError)
    return (
      <div role='alert' className='space-y-3 p-6'>
        <p className='text-muted-foreground text-sm'>Unable to load your dashboard profile.</p>
        <Button size='sm' variant='outline' onClick={() => void profileQuery.refetch()}>
          Retry
        </Button>
      </div>
    );
  if (!allowed)
    return (
      <p role='alert' className='text-destructive p-6 text-sm'>
        You do not have permission to view the dashboard.
      </p>
    );

  return <OverviewContext.Provider value={queries}>{children}</OverviewContext.Provider>;
}
