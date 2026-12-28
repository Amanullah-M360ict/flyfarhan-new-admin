'use client';
import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { z } from 'zod';
import { useAppForm } from '@/lib/form';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Label } from '@/components/ui/label';
import { LookupSelect } from './lookup';
import { FareSelect } from './fare-select';
import { bookingHoldMutations, invalidateFares } from '../api/queries';
import type { TBookingHold } from '../api/booking-hold-types';
import type { TGroupFare } from '../api/types';
const noteSchema = z.object({ note: z.string().trim().max(1000, 'Note is too long') });
const holdSchema = z.object({
  flight_id: z.string().regex(/^[1-9]\d*$/, 'Select a group fare'),
  hold_for_agency_id: z.string().regex(/^[1-9]\d*$/, 'Select an agency'),
  total_asked_seats: z
    .number({ error: 'Seats are required' })
    .int('Whole seats only')
    .positive('At least 1 seat'),
  hold_until: z.string().min(1, 'Choose a hold deadline'),
  note: z.string()
});
export function HoldDisableDialog({ hold, onClose }: { hold: TBookingHold; onClose: () => void }) {
  const client = useQueryClient();
  const submitting = useRef(false);
  const mutation = useMutation({
    ...bookingHoldMutations.update(),
    onSuccess: (result) => {
      toast.success(result.message || 'Hold disabled');
      onClose();
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => invalidateFares(client)
  });
  const form = useAppForm({
    defaultValues: { note: hold.note ?? '' },
    validators: { onSubmit: noteSchema },
    onSubmit: async ({ value }) => {
      if (submitting.current || mutation.isPending) return;
      submitting.current = true;
      try {
        await mutation
          .mutateAsync({ id: hold.id, values: { is_active: false, note: value.note.trim() } })
          .catch(() => {});
      } finally {
        submitting.current = false;
      }
    }
  });
  return (
    <form
      noValidate
      className='space-y-3'
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <p className='text-xs text-muted-foreground'>
        {hold.total_asked_seats} seat(s) held until{' '}
        {hold.hold_until ? hold.hold_until.replace('T', ' ').slice(0, 16) : '-'}. Disabling releases
        the hold.
      </p>
      <form.AppField
        name='note'
        children={(field) => <field.TextareaField label='Note' rows={3} />}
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
        <LoadingButton type='submit' size='sm' variant='destructive' loading={mutation.isPending}>
          Disable hold
        </LoadingButton>
      </div>
    </form>
  );
}
export function HoldCreateDialog({ onClose }: { onClose: () => void }) {
  const client = useQueryClient();
  const submitting = useRef(false);
  const [fare, setFare] = useState<TGroupFare | null>(null);
  const mutation = useMutation({
    ...bookingHoldMutations.create(),
    onSuccess: (result) => {
      toast.success(result.message || 'Hold created');
      onClose();
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => invalidateFares(client)
  });
  const form = useAppForm({
    defaultValues: {
      flight_id: '',
      hold_for_agency_id: '',
      total_asked_seats: 1,
      hold_until: '',
      note: ''
    },
    validators: { onSubmit: holdSchema },
    onSubmit: async ({ value }) => {
      if (submitting.current || mutation.isPending) return;
      if (
        Number.isFinite(Number(fare?.availability?.available_seats)) &&
        value.total_asked_seats > Number(fare?.availability?.available_seats)
      ) {
        toast.error('Requested seats exceed availability');
        return;
      }
      const deadline = value.hold_until.length === 16 ? value.hold_until + ':00' : value.hold_until;
      if (!Number.isFinite(Date.parse(deadline)) || Date.parse(deadline) <= Date.now()) {
        toast.error('Hold deadline must be in the future');
        return;
      }
      submitting.current = true;
      try {
        await mutation
          .mutateAsync({
            flight_id: Number(value.flight_id),
            hold_for_agency_id: Number(value.hold_for_agency_id),
            total_asked_seats: value.total_asked_seats,
            hold_until: deadline,
            note: value.note.trim() || undefined
          })
          .catch(() => {});
      } finally {
        submitting.current = false;
      }
    }
  });
  return (
    <form
      noValidate
      className='space-y-3'
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field
        name='flight_id'
        children={(field) => (
          <div
            className={cn(
              'space-y-1.5',
              field.state.meta.errors.length > 0 &&
                '[&_[data-slot=popover-trigger]]:border-destructive'
            )}
          >
            <Label>
              Group fare <span className='text-destructive'>*</span>
            </Label>
            <FareSelect
              label='Group fare'
              value={field.state.value}
              onSelect={(item) => {
                setFare(item);
                field.handleChange(String(item.id));
              }}
            />
            {fare && (
              <p className='text-xs text-muted-foreground'>
                {fare.availability?.available_seats ?? 0} seat(s) available
              </p>
            )}
            {field.state.meta.errors.length > 0 && (
              <p className='text-xs text-destructive'>Select a group fare</p>
            )}
          </div>
        )}
      />
      <form.Field
        name='hold_for_agency_id'
        children={(field) => (
          <div
            className={cn(
              'space-y-1.5',
              field.state.meta.errors.length > 0 &&
                '[&_[data-slot=popover-trigger]]:border-destructive'
            )}
          >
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
