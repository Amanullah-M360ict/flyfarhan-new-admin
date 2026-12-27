'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppForm } from '@/lib/form';
import { z } from 'zod';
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
import { hotelMutations, hotelQueries } from '../api/queries';
import { hotelStatuses } from '../api/types';
const schema = z.object({ status: z.enum(hotelStatuses) });
export function UpdateHotelStatus({
  id,
  current,
  onClose
}: {
  id: number;
  current: string;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const mutation = useMutation({
    ...hotelMutations.status(),
    onSuccess: async (result) => {
      toast.success(result.message || 'Hotel booking updated');
      onClose();
      await client.invalidateQueries({ queryKey: hotelQueries.all() });
    },
    onError: (error) => toast.error(error.message)
  });
  const initial =
    hotelStatuses.find((status) => status.toLowerCase() === current?.toLowerCase()) ?? 'Pending';
  const form = useAppForm({
    defaultValues: { status: initial },
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      if (!mutation.isPending)
        await mutation.mutateAsync({ id, status: value.status }).catch(() => {});
    }
  });
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className='sm:max-w-[400px]'>
        <DialogHeader>
          <DialogTitle>Update hotel booking</DialogTitle>
          <DialogDescription>
            Booking #{id} | Current status {current || 'Unknown'}
          </DialogDescription>
        </DialogHeader>
        <form
          className='space-y-4'
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <form.AppField
            name='status'
            children={(field) => (
              <field.SelectField
                label='Status'
                required
                options={hotelStatuses.map((status) => ({ value: status, label: status }))}
              />
            )}
          />
          <div className='flex justify-end gap-2'>
            <Button type='button' variant='outline' disabled={mutation.isPending} onClick={onClose}>
              Cancel
            </Button>
            <form.Subscribe
              selector={(state) => state.values.status}
              children={(status) => (
                <LoadingButton
                  type='submit'
                  loading={mutation.isPending}
                  disabled={status.toLowerCase() === current?.toLowerCase()}
                >
                  Update
                </LoadingButton>
              )}
            />
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
