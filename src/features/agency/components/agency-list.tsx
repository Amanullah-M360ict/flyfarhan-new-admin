'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { useAgencyAccess } from '../hooks/use-agency-access';
import { agencyListQuery } from '../api/queries';
import { buildAgencyListParams, downloadAgencies } from '../api/service';
import type { IAgency } from '../api/types';
import { AgencyForm } from './agency-form';
import { AgencyMoney } from './agency-money';
import { agencyColumns } from './agency-columns';
import { agencyFilterDefaults, agencyFilters, agencyPageSizes } from './agency-list-config';
export function AgencyList() {
  const { profileQuery, canRead, canWrite, canList } = useAgencyAccess();
  const state = useApiListState(agencyFilterDefaults, { pageSizes: agencyPageSizes });
  const params = { ...state.filters, page: state.page, limit: state.pageSize };
  const canQuery = canRead && (canList || state.filters.q.trim().length >= 5);
  const query = useQuery({ ...agencyListQuery(params, canList), enabled: canQuery });
  const [create, setCreate] = useState(false),
    [money, setMoney] = useState<IAgency | null>(null),
    [downloading, setDownloading] = useState<'pdf' | 'csv' | null>(null);
  const columns = agencyColumns({ canWrite, onMoney: setMoney });
  async function download(type: 'pdf' | 'csv') {
    if (downloading) return;
    setDownloading(type);
    try {
      await downloadAgencies(buildAgencyListParams(params, canList), type);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Download failed');
    } finally {
      setDownloading(null);
    }
  }
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry loading permissions</Button>
      </PageContainer>
    );
  return (
    <PageContainer
      pageTitle='Agencies'
      pageDescription='Manage agencies, registration requests and balances.'
      isLoading={profileQuery.isPending}
      access={profileQuery.isPending || canRead}
      pageHeaderAction={
        <>
          {canWrite && canList && <Button onClick={() => setCreate(true)}>Create agency</Button>}
          {canList && (
            <>
              {(['pdf', 'csv'] as const).map((type) => (
                <LoadingButton
                  key={type}
                  variant='outline'
                  loading={downloading === type}
                  disabled={!!downloading}
                  onClick={() => void download(type)}
                >
                  Download {type.toUpperCase()}
                </LoadingButton>
              ))}
            </>
          )}
        </>
      }
    >
      <ApiDataList
        query={query}
        state={state}
        columns={columns}
        filterConfig={agencyFilters(canList)}
        enabled={canQuery}
        label='agencies'
        caption='Agencies'
        disabledMessage='Enter at least 5 characters of an agency name or email to search.'
      />
      {create && canWrite && <AgencyForm mode='create' onClose={() => setCreate(false)} />}
      {money && canWrite && (
        <AgencyMoney agencyId={money.id} balance={money.balance} onClose={() => setMoney(null)} />
      )}
    </PageContainer>
  );
}
