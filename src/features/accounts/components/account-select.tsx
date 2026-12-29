'use client';
import { useEffect, useId, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandInput, CommandList, CommandItem } from '@/components/ui/command';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { getAccounts } from '../api/service';
import { accountsQueries } from '../api/queries';
import type { Account } from '../api/types';
const label = (account: Account) =>
  [account.bank_name, account.account_name, account.account_number].filter(Boolean).join(' / ');
export function AccountSelect({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false),
    [search, setSearch] = useState(''),
    [deferred, setDeferred] = useState(''),
    [selected, setSelected] = useState<Account | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setDeferred(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);
  const query = useInfiniteQuery({
    queryKey: [...accountsQueries.all(), 'options', deferred],
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) =>
      getAccounts({ skip: pageParam, limit: 50, q: deferred, status: '' }, signal),
    getNextPageParam: (last, pages) => {
      const count = pages.reduce((sum, page) => sum + (page.data?.length ?? 0), 0);
      return last.total !== undefined
        ? count < last.total
          ? count
          : undefined
        : last.data?.length === 50
          ? count
          : undefined;
    },
    enabled: open,
    staleTime: 60_000,
    refetchOnWindowFocus: false
  });
  const rows = [
    ...new Map(
      query.data?.pages.flatMap((page) => page.data ?? []).map((account) => [account.id, account])
    ).values()
  ];
  const current =
    rows.find((account) => String(account.id) === value) ||
    (selected && String(selected.id) === value ? selected : null);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type='button'
            variant='outline'
            role='combobox'
            aria-label='Deposited to account'
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            className='h-7 w-full min-w-0 justify-between px-2 text-xs font-normal'
          />
        }
      >
        <span className='truncate'>
          {current ? label(current) : value ? 'Account #' + value : 'All accounts'}
        </span>
        <Icons.chevronsUpDown className='size-3' />
      </PopoverTrigger>
      <PopoverContent align='start' className='w-80 max-w-[90vw] p-0'>
        <Command shouldFilter={false}>
          <CommandInput
            placeholder='Search account name...'
            value={search}
            onValueChange={setSearch}
          />
          <CommandList id={listId}>
            <CommandItem
              value='__all_accounts__'
              onSelect={() => {
                onChange('');
                setOpen(false);
              }}
            >
              All accounts
            </CommandItem>
            {query.isPending ? (
              <p role='status' className='p-3 text-xs text-muted-foreground'>
                Loading accounts...
              </p>
            ) : query.isError ? (
              <div className='space-y-2 p-3'>
                <p role='alert' className='text-xs text-destructive'>
                  {query.error.message}
                </p>
                <Button
                  type='button'
                  size='xs'
                  variant='outline'
                  onClick={() => void query.refetch()}
                >
                  Retry
                </Button>
              </div>
            ) : (
              <>
                {rows.map((account) => (
                  <CommandItem
                    key={account.id}
                    value={String(account.id)}
                    onSelect={() => {
                      setSelected(account);
                      onChange(String(account.id));
                      setOpen(false);
                    }}
                  >
                    <span className='min-w-0 flex-1'>
                      <span className='block truncate'>{label(account)}</span>
                      <span className='text-xs text-muted-foreground'>
                        {account.type} / {account.branch_name}
                      </span>
                    </span>
                    {String(account.id) === value && <Icons.check className='size-3' />}
                  </CommandItem>
                ))}
                {!rows.length && (
                  <p className='p-3 text-xs text-muted-foreground'>No accounts found.</p>
                )}
                {query.hasNextPage && (
                  <Button
                    type='button'
                    size='xs'
                    variant='ghost'
                    className='w-full'
                    disabled={query.isFetchingNextPage}
                    onClick={() => void query.fetchNextPage()}
                  >
                    {query.isFetchingNextPage ? 'Loading...' : 'Load more'}
                  </Button>
                )}
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
