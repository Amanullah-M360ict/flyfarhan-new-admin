'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { FileUploader } from '@/components/file-uploader';
import { AgencyDocument } from '@/features/agency/components/agency-actions';
import { groupTicketQuery, invalidateFares } from '../api/queries';
import { uploadGroupTicket } from '../api/service';
import { groupDate } from '../booking-format';
export function BookingTicketPanel({ fareId, canWrite }: { fareId: number; canWrite: boolean }) {
  const client = useQueryClient();
  const [files, setFiles] = useState<File[]>([]);
  const query = useQuery(groupTicketQuery(fareId));
  const mutation = useMutation({
    mutationKey: ['group-fare', 'booking-action', 'upload', fareId],
    mutationFn: (file: File) => uploadGroupTicket(fareId, file),
    retry: false,
    onSuccess: async (result) => {
      toast.success(result.message || 'Ticket uploaded');
      setFiles([]);
      await invalidateFares(client);
    },
    onError: (error) => toast.error(error.message)
  });
  return (
    <section className='space-y-3 rounded-lg border p-3'>
      <h3 className='text-sm font-semibold'>Ticket information</h3>
      {query.isPending ? (
        <p className='text-xs text-muted-foreground'>Loading ticket information...</p>
      ) : query.isError ? (
        <div className='flex items-center gap-2 text-xs text-destructive'>
          {query.error.message}
          <Button size='xs' variant='outline' onClick={() => void query.refetch()}>
            Retry
          </Button>
        </div>
      ) : query.data?.data ? (
        <>
          <AgencyDocument path={query.data.data.ticket_url} label='View ticket' />
          <p className='text-xs text-muted-foreground'>
            Created {groupDate(query.data.data.created_at, true)}
            {query.data.data.updated_at
              ? ' / Updated ' + groupDate(query.data.data.updated_at, true)
              : ''}
          </p>
          {query.data.data.sent_booking_ids?.length > 0 && (
            <p className='text-xs text-muted-foreground'>
              Sent to booking IDs: {query.data.data.sent_booking_ids.join(', ')}
            </p>
          )}
          <div className='space-y-2'>
            {(query.data.data.logs ?? []).map((log, index) => (
              <div key={index} className='border-l-2 pl-3 text-xs'>
                <p className='font-medium'>{log.message}</p>
                <p className='mt-0.5 text-muted-foreground'>
                  {groupDate(log.timestamp, true)} / {log.status || 'Success'}
                </p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className='text-xs text-muted-foreground'>No ticket uploaded.</p>
      )}
      {canWrite && (
        <details className='border-t pt-2'>
          <summary className='cursor-pointer text-xs font-medium'>Upload / replace ticket</summary>
          <div className='mt-3 space-y-2'>
            <FileUploader
              value={files}
              onValueChange={setFiles}
              maxFiles={1}
              maxSize={2 * 1024 * 1024}
              accept={{ 'image/*': [] }}
              disabled={mutation.isPending}
            />
            <div className='flex justify-end'>
              <LoadingButton
                size='sm'
                loading={mutation.isPending}
                disabled={!files.length}
                onClick={() => {
                  const file = files[0];
                  if (!file || mutation.isPending) return;
                  if (!file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) {
                    toast.error('Choose an image up to 2 MB');
                    return;
                  }
                  mutation.mutate(file);
                }}
              >
                Save ticket
              </LoadingButton>
            </div>
          </div>
        </details>
      )}
    </section>
  );
}
