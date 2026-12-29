'use client';
import { useState } from 'react';
import type { SupportDraft } from '../api/types';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useApiListState } from '@/components/data-table/use-api-list-state';
import { replaceListSearch } from '@/components/data-table/list-navigation';
import { cn } from '@/lib/utils';
import { supportDefaults, supportId } from '../api/list-params';
import { supportQueries } from '../api/queries';
import { ConversationList } from './conversation-list';
import { SupportChatArea } from './chat-area';
const selectSupport = (id: number | null) => {
  const next = new URLSearchParams(window.location.search);
  if (id === null) next.delete('conversation');
  else next.set('conversation', String(id));
  replaceListSearch(window, next.toString());
};
export function SupportMessenger({ canWrite }: { canWrite: boolean }) {
  const [drafts, setDrafts] = useState<Record<number, SupportDraft>>({});
  const params = useSearchParams(),
    selected = supportId(params.get('conversation'));
  const state = useApiListState(supportDefaults, { defaultPageSize: 20, pageSizes: [20, 50, 100] });
  const query = useQuery(
    supportQueries.list({ ...state.filters, skip: state.skip, limit: state.pageSize })
  );

  return (
    <div className='grid h-[calc(100dvh-15rem)] min-h-96 w-full grid-cols-1 gap-3 overflow-hidden rounded-2xl border border-border/50 bg-background/70 p-2 sm:p-3 lg:grid-cols-[minmax(280px,30%)_minmax(0,1fr)]'>
      <div className={cn('min-h-0 [&>aside]:h-full', selected !== null && 'hidden lg:block')}>
        <ConversationList
          query={query}
          state={state}
          selected={selected}
          onSelect={selectSupport}
        />
      </div>
      <div className={cn('min-h-0 [&>section]:h-full', selected === null && 'hidden lg:block')}>
        {selected !== null ? (
          <SupportChatArea
            key={selected}
            id={selected}
            canWrite={canWrite}
            draft={drafts[selected] ?? { message: '', file: null }}
            onDraftChange={(draft) => setDrafts((current) => ({ ...current, [selected]: draft }))}
            summary={query.data?.data?.find((row) => row.id === selected)}
            onBack={() => selectSupport(null)}
          />
        ) : (
          <div className='flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-border/40 bg-background/80 p-6 text-center'>
            <p className='text-sm font-medium'>Select a support conversation</p>
            <p className='max-w-xs text-xs text-muted-foreground'>
              Find a PNR on the left to view booking context and reply to the agency.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
