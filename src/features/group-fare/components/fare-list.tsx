'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';

import { toast } from 'sonner';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { fareColumns } from './fare-columns';
import { fareFilterDefaults, fareFilters } from './fare-list-config';
import { Icons } from '@/components/icons';
import { FareEditableCell } from './fare-editable-cell';
import { FareActionDialog, type FareAction } from './fare-actions';
import { useFareAccess } from '../hooks/use-fare-access';
import { fareListQuery, invalidateFares } from '../api/queries';
import { groupFareRequest, downloadFareReport } from '../api/service';
import type { TGroupFare } from '../api/types';
export function FareList() {
  const access = useFareAccess(),
    client = useQueryClient();
  const state = useApiListState(fareFilterDefaults, { pageSizes: [20, 50, 100] });
  const filters = {
    ...state.filters,
    page: state.page,
    limit: state.pageSize,
    type: state.filters.type === 'all' ? '' : state.filters.type
  };
  const query = useQuery({
    ...fareListQuery(filters),
    enabled: access.canRead,
    placeholderData: keepPreviousData
  });
  const rows = query.data?.data ?? [],
    total = query.data?.total ?? rows.length;
  const scope = JSON.stringify(filters);
  const [selection, setSelection] = useState<{ scope: string; ids: number[] }>({
    scope: '',
    ids: []
  });
  const selected = selection.scope === scope ? selection.ids : [];
  const [action, setAction] = useState<FareAction | null>(null);
  const [bulk, setBulk] = useState<{ active: boolean; ids: number[] } | null>(null);
  const [downloading, setDownloading] = useState<number | 'active' | null>(null);
  const mutation = useMutation({
    mutationFn: ({ active, ids }: { active: boolean; ids: number[] }) => {
      if (!access.canWrite || !ids.length) throw new Error('Select group fares to update');
      return groupFareRequest('', {
        method: 'PATCH',
        body: JSON.stringify(ids.map((id) => ({ id, is_active: active })))
      });
    },
    onSuccess: async (result) => {
      toast.success(result.message || 'Group fares updated');
      setBulk(null);
      setSelection({ scope, ids: [] });
      await invalidateFares(client);
    },
    onError: (error) => toast.error(error.message)
  });
  const download = async (id?: number) => {
    if (downloading !== null) return;
    setDownloading(id ?? 'active');
    try {
      await downloadFareReport(id);
      toast.success('Report downloaded');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Download failed');
    } finally {
      setDownloading(null);
    }
  };
  const busy = query.isPlaceholderData || mutation.isPending;
  const selectedActive = rows
    .filter((row) => selected.includes(row.id) && row.is_active)
    .map((row) => row.id);
  const selectedInactive = rows
    .filter((row) => selected.includes(row.id) && !row.is_active)
    .map((row) => row.id);
  const editable = (fare: TGroupFare, field: string, value: string | number) => (
    <FareEditableCell
      id={fare.id}
      field={field}
      value={value}
      canWrite={access.canWrite}
      disabled={busy}
    />
  );
  const columns = fareColumns({
    canWrite: access.canWrite,
    busy,
    rows,
    selected,
    scope,
    setSelection,
    editable,
    downloading,
    download,
    onAction: setAction
  });
  return (
    <PageContainer
      pageTitle='Group Fare List'
      pageDescription='Manage Group Fare List'
      isLoading={access.loading}
      access={access.loading || access.canRead}
      pageHeaderAction={
        access.canCreate ? (
          <Button render={<Link aria-label='Open page' href='/dashboard/group-fare-add' />}>
            <Icons.add className='size-4' />
            Add New Group Fare
          </Button>
        ) : undefined
      }
    >
      <div className='space-y-4'>
        <ApiDataList
          query={query}
          state={state}
          columns={columns}
          caption='Group fares'
          label='fares'
          filterConfig={fareFilters}
          filtersApplyMode='submit'
          validateFilters={(values) =>
            values.from_date && values.before_date && values.from_date > values.before_date
              ? 'From date must not be after before date'
              : undefined
          }
          filtersDisabled={mutation.isPending}
          filterFooterActions={
            <>
              {' '}
              <LoadingButton
                size='sm'
                className='rounded-md'
                loading={downloading === 'active'}
                disabled={downloading !== null}
                onClick={() => void download()}
              >
                <Icons.download className='size-4' />
                Download Active Report
              </LoadingButton>
              {access.canWrite && (
                <>
                  <Button
                    size='sm'
                    variant='secondary'
                    className='rounded-md'
                    disabled={!selectedActive.length || query.isFetching || mutation.isPending}
                    onClick={() => setBulk({ active: false, ids: selectedActive })}
                  >
                    Bulk Disable ({selectedActive.length})
                  </Button>
                  <Button
                    size='sm'
                    className='rounded-md'
                    disabled={!selectedInactive.length || query.isFetching || mutation.isPending}
                    onClick={() => setBulk({ active: true, ids: selectedInactive })}
                  >
                    Bulk Enable ({selectedInactive.length})
                  </Button>
                </>
              )}
            </>
          }
          pagination={{
            disabled: mutation.isPending,
            summary: selected.length + ' of ' + total + ' row(s) selected.'
          }}
        />
      </div>
      {action && (
        <FareActionDialog
          key={action.kind + action.fare.id}
          action={action}
          onClose={() => setAction(null)}
        />
      )}
      <Dialog
        open={bulk !== null}
        onOpenChange={(open) => {
          if (!open && !mutation.isPending) setBulk(null);
        }}
      >
        <DialogContent className='sm:max-w-[420px]'>
          <DialogHeader>
            <DialogTitle>{bulk?.active ? 'Enable' : 'Disable'} selected fares?</DialogTitle>
          </DialogHeader>
          <p className='text-sm text-muted-foreground'>
            This will update {bulk?.ids.length ?? 0} selected group fares.
          </p>
          <div className='flex justify-end gap-2'>
            <Button
              size='sm'
              variant='outline'
              disabled={mutation.isPending}
              onClick={() => setBulk(null)}
            >
              Cancel
            </Button>
            <LoadingButton
              size='sm'
              variant={bulk?.active ? 'default' : 'destructive'}
              loading={mutation.isPending}
              onClick={() => {
                if (bulk) mutation.mutate(bulk);
              }}
            >
              Confirm
            </LoadingButton>
          </div>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
