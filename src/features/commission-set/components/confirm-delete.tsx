'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { useSaveCommission } from '../hooks/use-save-commission';
import type { MutationInput } from '../api/types';
export function ConfirmDelete({
  title,
  input,
  onClose
}: {
  title: string;
  input: MutationInput;
  onClose: () => void;
}) {
  const mutation = useSaveCommission();
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            This removes the selected configuration. Confirm to continue.
          </DialogDescription>
        </DialogHeader>
        <div className='flex justify-end gap-2'>
          <Button variant='outline' disabled={mutation.isPending} onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            variant='destructive'
            loading={mutation.isPending}
            onClick={async () => {
              if (await mutation.save(input)) onClose();
            }}
          >
            Delete
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
