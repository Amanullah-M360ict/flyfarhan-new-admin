'use client';
import { lazy, Suspense, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Button, buttonVariants } from '@/components/ui/button';
import { ApiDataTable } from '@/components/data-table/api-data-table';
import { cn } from '@/lib/utils';
import { commissionQueries } from '../api/queries';
import { useCommissionAccess } from '../hooks/use-commission-access';
import { useSaveCommission } from '../hooks/use-save-commission';
import type { ApiCommission } from '../api/types';
import { apiColumns } from './list-columns';
import { rateFields, statusField } from './editor-config';
import { numeric } from '../utils';
const CommissionEditor = lazy(() =>
  import('./commission-editor').then((m) => ({ default: m.CommissionEditor }))
);
export function CommissionDetailPage({ id }: { id: number }) {
  const access = useCommissionAccess(),
    query = useQuery({ ...commissionQueries.detail(id), enabled: access.canRead }),
    vendors = useQuery({ ...commissionQueries.vendors(), enabled: access.canRead });
  const mutation = useSaveCommission(),
    [editing, setEditing] = useState<ApiCommission | 'assign' | null>(null),
    data = query.data?.data;
  const available = (vendors.data?.data ?? []).filter(
    (v) => !data?.api.some((item) => item.api_id === v.id)
  );
  const invalidate = [
    ['commission-set', 'detail', id],
    ['commission-set', 'rules']
  ] as const;
  return (
    <PageContainer
      pageTitle={data ? data.name + ' - API commissions' : 'Commission set details'}
      pageDescription='Base commissions and API availability.'
      isLoading={access.loading}
      access={access.loading || access.profileQuery.isError || access.canRead}
      pageHeaderAction={
        <div className='flex gap-2'>
          <Link
            href='/dashboard/commission-set-list'
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
          >
            Back to sets
          </Link>
          {access.canRead && access.canWrite && (
            <Button
              size='sm'
              disabled={
                query.isPending ||
                query.isError ||
                vendors.isPending ||
                vendors.isError ||
                !available.length
              }
              onClick={() => setEditing('assign')}
            >
              Assign API
            </Button>
          )}
        </div>
      }
    >
      {access.profileQuery.isError ? (
        <Button size='sm' variant='outline' onClick={() => void access.profileQuery.refetch()}>
          Retry permissions
        </Button>
      ) : (
        access.canRead && (
          <div className='space-y-2'>
            {vendors.isError && (
              <Button size='xs' variant='outline' onClick={() => void vendors.refetch()}>
                Retry vendors
              </Button>
            )}
            <div className='flex justify-end'>
              <Button
                size='xs'
                variant='outline'
                disabled={query.isFetching}
                onClick={() => void query.refetch()}
              >
                Refresh
              </Button>
            </div>
            <ApiDataTable
              data={data?.api ?? []}
              columns={apiColumns(
                setEditing,
                (api) =>
                  void mutation.save({
                    path: String(id),
                    method: 'PUT',
                    body: { update: [{ id: api.id, status: !api.status }] },
                    invalidate
                  }),
                access.canWrite,
                mutation.isPending,
                id
              )}
              isLoading={query.isPending}
              isFetching={query.isFetching}
              error={query.isError ? query.error.message : undefined}
              onRetry={() => void query.refetch()}
              getRowId={(row) => row.id}
              caption='API commissions'
            />
          </div>
        )
      )}
      <Suspense fallback={<p role='status'>Opening form...</p>}>
        {access.canRead && access.canWrite && editing && (
          <CommissionEditor
            key={editing === 'assign' ? 'assign' : editing.id}
            skipUnchanged={editing !== 'assign'}
            title={
              editing === 'assign' ? 'Assign API' : 'Edit ' + editing.api_name + ' commissions'
            }
            onClose={() => setEditing(null)}
            fields={
              editing === 'assign'
                ? [
                    {
                      key: 'api_id',
                      label: 'API',
                      kind: 'select',
                      required: true,
                      options: available.map((v) => ({ value: String(v.id), label: v.api }))
                    }
                  ]
                : [...rateFields, statusField].map((field) => ({
                    ...field,
                    initial: String(
                      editing[field.key as keyof ApiCommission] ?? field.initial ?? ''
                    )
                  }))
            }
            build={(values) =>
              editing === 'assign'
                ? {
                    path: 'assign',
                    method: 'POST',
                    body: { set_id: id, api_id: Number(values.api_id) },
                    invalidate
                  }
                : {
                    path: String(id),
                    method: 'PUT',
                    body: {
                      update: [
                        {
                          id: editing.id,
                          status: values.status === 'true',
                          ...Object.fromEntries(
                            rateFields.map((f) => [
                              f.key,
                              f.kind === 'number' ? numeric(values[f.key]) : values[f.key]
                            ])
                          )
                        }
                      ]
                    },
                    invalidate
                  }
            }
          />
        )}
      </Suspense>
    </PageContainer>
  );
}
