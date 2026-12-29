'use client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { commissionQueries } from '../api/queries';
export function BalanceCards() {
  const query = useQuery(commissionQueries.balance()),
    data = query.data?.data;
  const balances = [
    {
      name: 'BDFARE',
      amount: data?.bdfareBalance?.balance,
      currency: data?.bdfareBalance?.currencyCode
    },
    {
      name: 'NZTRIP',
      amount: data?.nztripBalance?.amount,
      currency: data?.nztripBalance?.currency
    },
    {
      name: 'WT NDC Portal',
      amount: data?.wtNdcPortalBalance?.balance,
      currency: data?.wtNdcPortalBalance?.currencyCode
    }
  ];
  return (
    <section className='space-y-2 rounded-xl border p-3'>
      <div className='flex items-center justify-between'>
        <h2 className='text-sm font-medium'>API balances</h2>
        <Button
          size='xs'
          variant='ghost'
          disabled={query.isFetching}
          onClick={() => void query.refetch()}
        >
          Refresh
        </Button>
      </div>
      {query.isError ? (
        <p role='alert' className='text-xs text-destructive'>
          {query.error.message}
        </p>
      ) : (
        <div className='grid grid-cols-1 gap-2 sm:grid-cols-3 xl:grid-cols-1'>
          {balances.map((item) => (
            <div
              key={item.name}
              className='flex items-center justify-between rounded-lg border bg-muted/30 px-2 py-2 text-xs'
            >
              <span className='text-muted-foreground'>{item.name}</span>
              <span className='font-medium tabular-nums'>
                {query.isFetching || item.amount == null
                  ? '-'
                  : item.currency +
                    ' ' +
                    Number(item.amount).toLocaleString('en-BD', { maximumFractionDigits: 2 })}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
