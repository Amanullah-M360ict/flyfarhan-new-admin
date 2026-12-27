'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAppForm } from '@/lib/form';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';
import { LookupSelect } from './lookup';
import { groupFareRequest } from '../api/service';
import { invalidateFares } from '../api/queries';
import type { TGroupFare } from '../api/types';
export type FareAction = {
  kind: 'clone' | 'hold' | 'edit';
  fare: TGroupFare;
  field?: string;
  value?: string | number;
};
const editSchema = z.object({ value: z.string().trim().min(1, 'A value is required') });
export function FareActionDialog({ action, onClose }: { action: FareAction; onClose: () => void }) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className='sm:max-w-[440px]'>
        <DialogHeader>
          <DialogTitle>
            {action.kind === 'clone'
              ? 'Clone group fare'
              : action.kind === 'hold'
                ? 'Create agency hold'
                : 'Update ' + action.field?.replaceAll('_', ' ')}{' '}
            ? #{action.fare.id}
          </DialogTitle>
        </DialogHeader>
        {action.kind === 'clone' ? (
          <CloneFare id={action.fare.id} onClose={onClose} />
        ) : action.kind === 'hold' ? (
          <HoldFare fare={action.fare} onClose={onClose} />
        ) : (
          <EditField action={action} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}
function useFareMutation(onClose: () => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      path,
      body,
      method = 'POST'
    }: {
      path: string;
      body: unknown;
      method?: string;
    }) => groupFareRequest(path, { method, body: JSON.stringify(body) }),
    onSuccess: async (result) => {
      toast.success(result.message || 'Saved successfully');
      onClose();
      await invalidateFares(client);
    },
    onError: (error) => toast.error(error.message)
  });
}
function CloneFare({ id, onClose }: { id: number; onClose: () => void }) {
  const [dates, setDates] = useState<Date[]>([]);
  const mutation = useFareMutation(onClose);
  return (
    <div className='space-y-3'>
      <p className='text-xs text-muted-foreground'>Select one or more departure dates.</p>
      <Calendar
        mode='multiple'
        selected={dates}
        onSelect={(days) => setDates(days ?? [])}
        className='mx-auto w-fit rounded-lg border'
      />
      <div className='flex justify-end gap-2'>
        <Button size='sm' variant='outline' disabled={mutation.isPending} onClick={onClose}>
          Cancel
        </Button>
        <LoadingButton
          size='sm'
          loading={mutation.isPending}
          disabled={!dates.length}
          onClick={() =>
            mutation.mutate({
              path: '/clone',
              body: {
                source_flight_id: id,
                departure_dates: dates.map((date) => format(date, 'yyyy-MM-dd'))
              }
            })
          }
        >
          Clone ({dates.length})
        </LoadingButton>
      </div>
    </div>
  );
}
function HoldFare({ fare, onClose }: { fare: TGroupFare; onClose: () => void }) {
  const mutation = useFareMutation(onClose);
  const form = useAppForm({
    defaultValues: { hold_for_agency_id: '', total_asked_seats: 1, hold_until: '', note: '' },
    validators: {
      onSubmit: z.object({
        hold_for_agency_id: z.string().min(1, 'Select an agency'),
        total_asked_seats: z.number().int().positive(),
        hold_until: z.string().min(1, 'Choose a hold deadline'),
        note: z.string()
      })
    },
    onSubmit: async ({ value }) => {
      if (mutation.isPending) return;
      if (
        Number.isFinite(Number(fare.availability?.available_seats)) &&
        value.total_asked_seats > Number(fare.availability.available_seats)
      ) {
        toast.error('Requested seats exceed availability');
        return;
      }
      if (
        !Number.isFinite(Date.parse(value.hold_until)) ||
        Date.parse(value.hold_until) <= Date.now()
      ) {
        toast.error('Hold deadline must be in the future');
        return;
      }
      await mutation
        .mutateAsync({
          path: '/booking-hold',
          body: {
            ...value,
            flight_id: fare.id,
            hold_for_agency_id: Number(value.hold_for_agency_id),
            hold_until: value.hold_until.length === 16 ? value.hold_until + ':00' : value.hold_until
          }
        })
        .catch(() => {});
    }
  });
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
      className='space-y-3'
    >
      <form.Field
        name='hold_for_agency_id'
        children={(field) => (
          <div className='space-y-1.5'>
            <Label>
              Agency <span className='text-destructive'>*</span>
            </Label>
            <LookupSelect
              kind='agencies'
              label='Agency'
              value={field.state.value}
              onSelect={(item) => field.handleChange(String(item.id))}
            />
            {field.state.meta.errors.length > 0 && (
              <p className='text-xs text-destructive'>Select an agency</p>
            )}
          </div>
        )}
      />
      <div className='grid grid-cols-2 gap-3'>
        <form.AppField
          name='total_asked_seats'
          children={(field) => <field.TextField label='Seats' type='number' min={1} required />}
        />
        <form.AppField
          name='hold_until'
          children={(field) => (
            <field.TextField label='Hold until' type='datetime-local' required />
          )}
        />
      </div>
      <form.AppField
        name='note'
        children={(field) => <field.TextareaField label='Note' rows={2} />}
      />
      <div className='flex justify-end gap-2'>
        <Button
          type='button'
          variant='outline'
          size='sm'
          disabled={mutation.isPending}
          onClick={onClose}
        >
          Cancel
        </Button>
        <LoadingButton type='submit' size='sm' loading={mutation.isPending}>
          Create hold
        </LoadingButton>
      </div>
    </form>
  );
}
function EditField({ action, onClose }: { action: FareAction; onClose: () => void }) {
  const mutation = useFareMutation(onClose);
  const numeric = action.field !== 'pnr';
  const form = useAppForm({
    defaultValues: { value: String(action.value ?? '') },
    validators: { onSubmit: numeric ? editSchema : z.object({ value: z.string() }) },
    onSubmit: async ({ value }) => {
      if (!action.field || mutation.isPending) return;
      const amount = Number(value.value);
      if (
        numeric &&
        (!Number.isFinite(amount) ||
          amount < 0 ||
          (action.field !== 'b2b_price' && !Number.isInteger(amount)))
      ) {
        toast.error('Enter a valid non-negative value');
        return;
      }
      if (
        action.field === 'reserved_seats' &&
        amount > Number(action.fare.availability?.total_seats)
      ) {
        toast.error('Reserved seats cannot exceed total seats');
        return;
      }
      await mutation
        .mutateAsync({
          path: '/' + action.fare.id,
          method: 'PATCH',
          body: { [action.field]: numeric ? amount : value.value.trim() }
        })
        .catch(() => {});
    }
  });
  return (
    <form
      noValidate
      className='space-y-3'
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField
        name='value'
        children={(field) => (
          <field.TextField
            label={action.field?.replaceAll('_', ' ') || 'Value'}
            inputMode={numeric ? 'decimal' : 'text'}
            required={numeric}
          />
        )}
      />
      <div className='flex justify-end gap-2'>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={onClose}
          disabled={mutation.isPending}
        >
          Cancel
        </Button>
        <LoadingButton type='submit' size='sm' loading={mutation.isPending}>
          Save
        </LoadingButton>
      </div>
    </form>
  );
}
