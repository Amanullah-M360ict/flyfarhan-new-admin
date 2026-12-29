'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { supportQueries } from '../api/queries';
import { isClosed, supportDate, ticketFields } from '../utils';
import { SupportStatus } from './support-status';
import { SupportMessageBubble } from './message-bubble';
import type { Support, SupportDraft } from '../api/types';
import { SupportComposer } from './message-composer';
export function SupportChatArea({
  id,
  canWrite,
  onBack,
  summary,
  draft,
  onDraftChange
}: {
  id: number;
  canWrite: boolean;
  summary?: Support;
  draft: SupportDraft;
  onDraftChange: (draft: SupportDraft) => void;
  onBack: () => void;
}) {
  const query = useQuery(supportQueries.detail(id)),
    data = query.data?.data;
  const viewport = useRef<HTMLDivElement>(null),
    nearBottom = useRef(true);
  const lastMessage = data?.message_data.at(-1)?.id;
  useEffect(() => {
    const container = viewport.current;
    if (container && nearBottom.current && lastMessage !== undefined)
      container.scrollTop = container.scrollHeight;
  }, [lastMessage]);
  if (query.isPending)
    return (
      <div
        role='status'
        className='flex h-full items-center justify-center text-sm text-muted-foreground'
      >
        Loading conversation...
      </div>
    );
  if (query.isError || !data)
    return (
      <div role='alert' className='space-y-3 p-4 text-sm'>
        <Button size='sm' variant='outline' onClick={onBack}>
          Back
        </Button>
        <p className='text-destructive'>{query.error?.message || 'Conversation unavailable'}</p>
        <Button size='sm' variant='outline' onClick={() => void query.refetch()}>
          Retry
        </Button>
      </div>
    );
  return (
    <section
      className='flex min-h-0 flex-col gap-3 overflow-hidden rounded-2xl border border-border/40 bg-background/80 p-3 sm:p-4'
      aria-label={'Support #' + id}
    >
      <header className='space-y-2 border-b pb-3'>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <div className='flex items-center gap-2'>
            <Button size='xs' variant='ghost' className='lg:hidden' onClick={onBack}>
              Back
            </Button>
            <h2 className='text-sm font-semibold'>
              Support #{id} {data.support_type}
            </h2>
            <SupportStatus status={data.status} />
          </div>
          <Button
            size='xs'
            variant='outline'
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            Refresh
          </Button>
        </div>
        <div className='flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground'>
          <Link
            href={'/dashboard/flight-booking/' + data.booking_id}
            className='font-medium text-primary hover:underline'
          >
            Booking #{data.booking_id}
          </Link>
          <span>PNR: {data.pnr_code || '-'}</span>
          <span>By: {data.created_by || '-'}</span>
          <span>{supportDate(data.created_at)}</span>
          {data.closed_by && <span>Closed by: {data.closed_by}</span>}
        </div>
        {summary && (
          <details className='rounded-lg bg-muted/40 px-2 py-1 text-xs'>
            <summary className='cursor-pointer'>Support details</summary>
            <dl className='grid grid-cols-2 gap-2 py-2 sm:grid-cols-3'>
              <div>
                <dt className='text-muted-foreground'>Refund amount</dt>
                <dd>
                  {summary.refund_amount == null
                    ? '-'
                    : 'BDT ' +
                      Number(summary.refund_amount).toLocaleString('en-BD', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                </dd>
              </div>
              <div>
                <dt className='text-muted-foreground'>Adjusted at</dt>
                <dd>{supportDate(summary.adjusted_at)}</dd>
              </div>
              <div>
                <dt className='text-muted-foreground'>Ticket numbers</dt>
                <dd className='break-words'>{summary.ticket_numbers || '-'}</dd>
              </div>
              <div>
                <dt className='text-muted-foreground'>Closed by</dt>
                <dd>{summary.closed_by || '-'}</dd>
              </div>
            </dl>
          </details>
        )}
        {data.ticket_data?.length > 0 && (
          <details className='rounded-lg bg-muted/40 px-2 py-1 text-xs'>
            <summary className='cursor-pointer'>
              Ticket information ({data.ticket_data.length})
            </summary>
            <div className='max-h-40 space-y-2 overflow-auto py-2'>
              {data.ticket_data.map((ticket, index) => (
                <dl
                  key={index}
                  className='grid grid-cols-2 gap-2 rounded-lg border p-2 sm:grid-cols-3'
                >
                  {ticketFields(ticket).map(([key, value]) => (
                    <div key={key}>
                      <dt className='capitalize text-muted-foreground'>
                        {key.replaceAll('_', ' ')}
                      </dt>
                      <dd className='break-words'>{String(value)}</dd>
                    </div>
                  ))}
                </dl>
              ))}
            </div>
          </details>
        )}
      </header>
      <div
        ref={viewport}
        role='log'
        aria-label='Support messages'
        aria-live='polite'
        aria-relevant='additions'
        className='min-h-0 flex-1 space-y-3 overflow-y-auto pr-1'
        onScroll={(event) => {
          const c = event.currentTarget;
          nearBottom.current = c.scrollHeight - c.scrollTop - c.clientHeight < 100;
        }}
      >
        {data.message_data.length ? (
          data.message_data.map((message) => (
            <SupportMessageBubble key={message.id} message={message} />
          ))
        ) : (
          <p className='py-12 text-center text-xs text-muted-foreground'>
            No messages in this conversation.
          </p>
        )}
      </div>
      {canWrite && !isClosed(data.status) ? (
        <SupportComposer id={id} draft={draft} onDraftChange={onDraftChange} />
      ) : (
        <p className='rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground'>
          {isClosed(data.status)
            ? 'This support conversation is closed.'
            : 'You have read-only access to this conversation.'}
        </p>
      )}
    </section>
  );
}
