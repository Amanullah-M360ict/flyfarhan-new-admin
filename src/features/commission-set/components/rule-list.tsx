'use client';
import { lazy, Suspense, useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { ApiListFilter } from '@/components/data-table/api-list-filters';
import { ApiDataList } from '@/components/data-table/api-data-list';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { Button } from '@/components/ui/button';
import { commissionQueries } from '../api/queries';
import type { Rule, RuleKind } from '../api/types';
import { localRows, text, rowId } from '../utils';
import { ruleColumns } from './rule-columns';
import { deleteRule, ruleLabels } from './rule-config';
const RuleEditor = lazy(() => import('./rule-editor').then((m) => ({ default: m.RuleEditor })));
const ConfirmDelete = lazy(() =>
  import('./confirm-delete').then((m) => ({ default: m.ConfirmDelete }))
);
export function RuleList({
  kind,
  id,
  setId,
  canWrite
}: {
  kind: RuleKind;
  id: number;
  setId: number;
  canWrite: boolean;
}) {
  const state = useApiListState(
    {
      filter: '',
      status: kind === 'tax' ? '' : 'true',
      pref_type: '',
      airline: '',
      tax_code: '',
      route_type: ''
    },
    { defaultPageSize: 20, pageSizes: [20, 50, 100] }
  );
  const params = new URLSearchParams();
  if (kind === 'preferences') {
    params.set('status', state.filters.status);
    if (state.filters.pref_type) params.set('pref_type', state.filters.pref_type);
  }
  if (kind === 'tax') {
    params.set('skip', String(state.skip));
    params.set('limit', String(state.pageSize));
    for (const key of ['airline', 'tax_code', 'route_type'] as const)
      if (state.filters[key]) params.set(key, state.filters[key]);
    if (state.filters.status) params.set('status', state.filters.status);
  }
  const path = kind + '/' + id + (params.size ? '?' + params : '');
  const valid =
    kind !== 'tax' ||
    ((!state.filters.airline || /^[A-Za-z0-9]{2}$/.test(state.filters.airline)) &&
      (!state.filters.tax_code || /^[A-Za-z0-9]{2,5}$/.test(state.filters.tax_code)));
  const query = useQuery({ ...commissionQueries.rules(path), enabled: valid });
  const [editing, setEditing] = useState<Rule | 'new' | null>(null),
    [deleting, setDeleting] = useState<Rule | null>(null);
  const local = useMemo(
    () =>
      localRows(query.data?.data ?? [], state.filters.filter, state.page, state.pageSize, (row) =>
        Object.values(row).map(text).join(' ')
      ),
    [query.data?.data, state.filters.filter, state.page, state.pageSize]
  );
  const page =
    kind === 'tax'
      ? { data: query.data?.data ?? [], total: query.data?.total, page: state.page }
      : local;
  const filterConfig: ApiListFilter<typeof state.filters>[] =
    kind === 'tax'
      ? [
          {
            key: 'airline',
            type: 'search',
            label: 'Airline code',
            placeholder: 'Airline code...',
            debounceMs: 400
          },
          {
            key: 'tax_code',
            type: 'search',
            label: 'Tax code',
            placeholder: 'Tax code...',
            debounceMs: 400
          },
          {
            key: 'route_type',
            type: 'select',
            label: 'Route',
            options: [
              { value: '', label: 'All routes' },
              ...['DOMESTIC', 'FROM_DAC', 'TO_DAC', 'SOTO'].map((value) => ({
                value,
                label: value.replaceAll('_', ' ')
              }))
            ]
          },
          {
            key: 'status',
            type: 'select',
            label: 'Status',
            options: [
              { value: '', label: 'All statuses' },
              { value: 'true', label: 'Active' },
              { value: 'false', label: 'Inactive' }
            ]
          }
        ]
      : [
          {
            key: 'filter',
            type: 'search',
            label: 'Search rules',
            placeholder: 'Search airline / route...',
            debounceMs: 300,
            hideLabel: true
          },
          ...(kind === 'preferences'
            ? [
                {
                  key: 'status' as const,
                  type: 'select' as const,
                  label: 'Status',
                  options: [
                    { value: 'true', label: 'Active' },
                    { value: 'false', label: 'Inactive' }
                  ]
                },
                {
                  key: 'pref_type' as const,
                  type: 'select' as const,
                  label: 'Preference',
                  options: [
                    { value: '', label: 'All preferences' },
                    { value: 'PREFERRED', label: 'Preferred' },
                    { value: 'BLOCKED', label: 'Blocked' }
                  ]
                }
              ]
            : [])
        ];
  return (
    <div className='space-y-3'>
      <div className='flex items-center justify-between gap-2'>
        <h2 className='text-sm font-medium'>{ruleLabels[kind]}</h2>
        {canWrite && (
          <Button
            size='sm'
            disabled={kind === 'routes' && (!Number.isSafeInteger(setId) || setId < 1)}
            onClick={() => setEditing('new')}
          >
            Add rule
          </Button>
        )}
      </div>
      <ApiDataList
        enabled={valid}
        disabledMessage='Use a 2-character airline code and a 2 to 5-character tax code.'
        query={{ ...query, data: page }}
        state={{ ...state, page: page.page }}
        columns={ruleColumns(kind, canWrite, setEditing, setDeleting)}
        filterConfig={filterConfig}
        getRowId={rowId}
        label='rules'
        caption={ruleLabels[kind]}
      />
      <Suspense fallback={<p role='status'>Opening rule...</p>}>
        {canWrite && editing && (
          <RuleEditor
            key={editing === 'new' ? 'new' : rowId(editing)}
            kind={kind}
            id={id}
            setId={setId}
            row={editing === 'new' ? undefined : editing}
            onClose={() => setEditing(null)}
          />
        )}{' '}
        {canWrite && deleting && (
          <ConfirmDelete
            title='Delete this rule?'
            input={deleteRule(kind, id, deleting)}
            onClose={() => setDeleting(null)}
          />
        )}
      </Suspense>
    </div>
  );
}
