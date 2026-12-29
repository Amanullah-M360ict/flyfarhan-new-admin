'use client';
import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { invalidateInvoice } from '@/features/agency-invoice/api/service';
import { isSessionExpired } from '@/lib/auth/session-expiry';
import { partialQueries, partialMutations } from '../api/queries';
import type { PartialPayment } from '../api/types';
import { partialMoney } from '../utils';
export function ExpirePartialDialog({
  invoice,
  onClose
}: {
  invoice: PartialPayment;
  onClose: () => void;
}) {
  const client = useQueryClient(),
    submitting = useRef(false);
  const mutation = useMutation({
    ...partialMutations.expire(),
    onSuccess: (result) => {
      toast.success(result.message || 'Invoice marked as expired');
      onClose();
    },
    onError: (error) => toast.error(error.message),
    onSettled: (_result, error) => {
      if (!isSessionExpired(error))
        return Promise.all([
          client.invalidateQueries({ queryKey: partialQueries.all() }),
          invalidateInvoice(client, invoice.id),
          client.invalidateQueries({ queryKey: ['overview'] })
        ]);
    }
  });
  const confirm = async () => {
    if (submitting.current) return;
    submitting.current = true;
    try {
      await mutation.mutateAsync(invoice.id).catch(() => {});
    } finally {
      submitting.current = false;
    }
  };
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submitting.current) onClose();
      }}
    >
      <DialogContent className='sm:max-w-[430px]'>
        <DialogHeader>
          <DialogTitle>Mark invoice as expired?</DialogTitle>
          <DialogDescription>
            {invoice.invoice_number || 'Invoice #' + invoice.id} will be marked as expired and
            removed from this active partial ledger.
          </DialogDescription>
        </DialogHeader>
        <div className='rounded-md border bg-muted/30 px-3 py-2 text-xs'>
          <p>{invoice.agency_info?.agency_name || 'Agency #' + invoice.agency_id}</p>
          <p className='mt-1 text-muted-foreground'>Outstanding: {partialMoney(invoice.due)}</p>
        </div>
        <p className='text-xs text-muted-foreground'>This screen does not offer an undo action.</p>
        <div className='flex justify-end gap-2'>
          <Button
            type='button'
            size='sm'
            variant='outline'
            disabled={mutation.isPending}
            onClick={() => {
              if (!submitting.current) onClose();
            }}
          >
            Cancel
          </Button>
          <LoadingButton
            type='button'
            size='sm'
            variant='destructive'
            loading={mutation.isPending}
            onClick={() => void confirm()}
          >
            Mark expired
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
