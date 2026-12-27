'use client';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppForm } from '@/lib/form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { b2cQueries, invalidateB2cBookings } from '../api/queries';
import { b2cRequest } from '../api/service';
export function BookingAction({
  id,
  action,
  onClose
}: {
  id: number;
  action: 'assign' | 'cancel';
  onClose: () => void;
}) {
  const client = useQueryClient();
  const staff = useQuery({ ...b2cQueries.staff(), enabled: action === 'assign' });
  const mutation = useMutation({
    mutationFn: ({ staff_id }: { staff_id: string }) =>
      b2cRequest('/' + id + (action === 'assign' ? '/assign-staff' : ''), {
        method: action === 'assign' ? 'POST' : 'DELETE',
        body: action === 'assign' ? JSON.stringify({ staff_id: Number(staff_id) }) : undefined
      }),
    onSuccess: async (result) => {
      toast.success(result.message || 'Booking updated');
      onClose();
      await invalidateB2cBookings(client);
    },
    onError: (error) => toast.error(error.message)
  });
  const form = useAppForm({
    defaultValues: { staff_id: '' },
    onSubmit: async ({ value }) => {
      if (action === 'assign' && !Number(value.staff_id)) {
        toast.error('Choose a staff member');
        return;
      }
      if (!mutation.isPending) await mutation.mutateAsync(value).catch(() => {});
    }
  });
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className='sm:max-w-[420px]'>
        <DialogHeader>
          <DialogTitle>{action === 'assign' ? 'Assign staff' : 'Cancel booking'}</DialogTitle>
          <DialogDescription>Booking #{id}</DialogDescription>
        </DialogHeader>
        <form
          className='space-y-4'
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
        >
          {action === 'assign' ? (
            <>
              <form.AppField
                name='staff_id'
                children={(field) => (
                  <field.ComboboxField
                    label='Staff member'
                    required
                    options={(staff.data?.data ?? [])
                      .filter((s) => s.status !== false)
                      .map((s) => ({ value: String(s.id), label: s.username }))}
                  />
                )}
              />
              {staff.isError && (
                <p className='text-xs text-destructive'>
                  {staff.error.message}
                  <Button
                    type='button'
                    variant='outline'
                    size='xs'
                    onClick={() => void staff.refetch()}
                  >
                    Retry
                  </Button>
                </p>
              )}
            </>
          ) : (
            <p className='text-sm'>Confirm cancellation of this booking?</p>
          )}
          <div className='flex justify-end gap-2'>
            <Button
              type='button'
              size='sm'
              variant='outline'
              disabled={mutation.isPending}
              onClick={onClose}
            >
              Close
            </Button>
            <LoadingButton
              type='submit'
              size='sm'
              variant={action === 'cancel' ? 'destructive' : 'default'}
              loading={mutation.isPending}
              disabled={action === 'assign' && staff.isPending}
            >
              Confirm
            </LoadingButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export function useB2cDocumentDownload() {
  const [loading, setLoading] = useState(false);
  return {
    loading,
    download: async (id: number, kind: 'gds' | 'agent', fare: 'with-fare' | 'without-fare') => {
      if (loading) return;
      setLoading(true);
      try {
        const { downloadB2cTicket } = await import('../pdf/download');
        await downloadB2cTicket(id, kind, fare);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Download failed');
      } finally {
        setLoading(false);
      }
    }
  };
}
