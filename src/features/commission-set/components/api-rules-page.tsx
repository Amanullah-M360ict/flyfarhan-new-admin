'use client';
import { Suspense, lazy } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import { Button, buttonVariants } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { replaceListSearch } from '@/components/data-table/list-navigation';
import { cn } from '@/lib/utils';
import { useCommissionAccess } from '../hooks/use-commission-access';
import type { RuleKind } from '../api/types';
import { ruleLabels } from './rule-config';
const RuleList = lazy(() => import('./rule-list').then((m) => ({ default: m.RuleList })));
const kinds: RuleKind[] = ['airlines', 'routes', 'blocks', 'preferences', 'tax'];
const legacy: Record<string, RuleKind> = {
  airline: 'airlines',
  route: 'routes',
  'booking-block': 'blocks',
  'Preferred-Airlines': 'preferences',
  'tax-commission': 'tax'
};
export function ApiRulesPage({ id }: { id: number }) {
  const access = useCommissionAccess(),
    params = useSearchParams(),
    value = params.get('tab') || 'airlines';
  const kind = kinds.includes(value as RuleKind)
    ? (value as RuleKind)
    : (legacy[value] ?? 'airlines');
  const setId = Number(params.get('commissionSetID') || params.get('CommissionID') || 0),
    name = params.get('name') || 'API #' + id;
  return (
    <PageContainer
      pageTitle={name + ' - Commission rules'}
      pageDescription='Airline and route commissions, booking restrictions and tax adjustments.'
      isLoading={access.loading}
      access={access.loading || access.profileQuery.isError || access.canRead}
      pageHeaderAction={
        <Link
          href={
            setId > 0 ? '/dashboard/commission-set-list/' + setId : '/dashboard/commission-set-list'
          }
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          Back to set
        </Link>
      }
    >
      {access.profileQuery.isError ? (
        <Button size='sm' variant='outline' onClick={() => void access.profileQuery.refetch()}>
          Retry permissions
        </Button>
      ) : (
        access.canRead && (
          <Tabs
            value={kind}
            onValueChange={(next) => {
              if (!kinds.includes(next as RuleKind)) return;
              const search = new URLSearchParams(window.location.search);
              for (const key of [
                'page',
                'filter',
                'status',
                'pref_type',
                'airline',
                'tax_code',
                'route_type'
              ])
                search.delete(key);
              search.set('tab', String(next));
              replaceListSearch(window, search.toString());
            }}
          >
            <div className='overflow-x-auto'>
              <TabsList aria-label='Commission rule type'>
                {kinds.map((tab) => (
                  <TabsTrigger key={tab} value={tab} className='text-xs'>
                    {ruleLabels[tab]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            <TabsContent value={kind}>
              <Suspense
                fallback={
                  <p role='status' className='p-4 text-xs'>
                    Loading rules...
                  </p>
                }
              >
                <RuleList key={kind} kind={kind} id={id} setId={setId} canWrite={access.canWrite} />
              </Suspense>
            </TabsContent>
          </Tabs>
        )
      )}
    </PageContainer>
  );
}
