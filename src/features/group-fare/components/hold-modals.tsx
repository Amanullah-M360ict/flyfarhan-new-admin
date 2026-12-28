'use client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { TBookingHold } from '../api/booking-hold-types';
import { HoldCreateDialog, HoldDisableDialog } from './hold-dialogs';
export function HoldModals({
  creating,
  target,
  createPending,
  disablePending,
  onCloseCreate,
  onCloseDisable
}: {
  creating: boolean;
  target: TBookingHold | null;
  createPending: boolean;
  disablePending: boolean;
  onCloseCreate: () => void;
  onCloseDisable: () => void;
}) {
  return (
    <>
      {creating && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !createPending) onCloseCreate();
          }}
        >
          <DialogContent showCloseButton={!createPending} className='sm:max-w-[440px]'>
            <DialogHeader>
              <DialogTitle>Create agency hold</DialogTitle>
            </DialogHeader>
            <HoldCreateDialog onClose={onCloseCreate} />
          </DialogContent>
        </Dialog>
      )}
      {target && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open && !disablePending) onCloseDisable();
          }}
        >
          <DialogContent showCloseButton={!disablePending} className='sm:max-w-[420px]'>
            <DialogHeader>
              <DialogTitle>Disable booking hold #{target.id}</DialogTitle>
            </DialogHeader>
            <HoldDisableDialog hold={target} onClose={onCloseDisable} />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
