'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAppForm } from '@/lib/form';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { LookupSelect } from '@/features/group-fare/components/lookup';
import { TimeZoneSelect } from '@/features/group-fare/components/time-zone-select';
import { groupFlightsMutations, groupFlightsQueries } from '../api/queries';
import type { GroupFlight } from '../api/types';
import { groupFlightSchema } from '../schema';

function timeInputValue(value?: string) {
  return value?.slice(0, 8) ?? '';
}

function timePayloadValue(value: string) {
  return value.length === 5 ? value + ':00' : value;
}

export function GroupFlightFormDialog({
  flight,
  onClose
}: {
  flight?: GroupFlight;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const mutation = useMutation({
    ...groupFlightsMutations.save(),
    onSuccess: (result) => {
      toast.success(result.message || (flight ? 'Group flight updated' : 'Group flight added'));
      onClose();
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => client.invalidateQueries({ queryKey: groupFlightsQueries.all() })
  });
  const form = useAppForm({
    defaultValues: {
      origin: flight?.origin ?? '',
      destination: flight?.destination ?? '',
      carrier: flight?.carrier ?? '',
      group_country: flight ? String(flight.group_country) : '',
      flight_number: flight?.flight_number ?? '',
      departure_time: timeInputValue(flight?.departure_time),
      departure_time_zone: flight?.departure_time_zone ?? '',
      arrival_time: timeInputValue(flight?.arrival_time),
      arrival_time_zone: flight?.arrival_time_zone ?? ''
    },
    validators: { onSubmit: groupFlightSchema },
    onSubmit: async ({ value }) => {
      if (mutation.isPending) return;
      await mutation
        .mutateAsync({
          id: flight?.id,
          payload: {
            ...value,
            group_country: Number(value.group_country),
            departure_time: timePayloadValue(value.departure_time),
            arrival_time: timePayloadValue(value.arrival_time)
          }
        })
        .catch(() => {});
    }
  });
  const busy = mutation.isPending;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>{flight ? 'Update group flight' : 'Add group flight'}</DialogTitle>
          <DialogDescription>
            Set the flight route, group country and local departure and arrival times.
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className='space-y-4'
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <fieldset disabled={busy} className='grid gap-3 sm:grid-cols-2'>
            <form.Field
              name='origin'
              children={(field) => {
                const invalid = field.state.meta.isTouched && field.state.meta.errors.length > 0;
                return (
                  <Field data-invalid={invalid}>
                    <FieldLabel htmlFor={field.name}>Origin *</FieldLabel>
                    <LookupSelect
                      kind='airports'
                      label='Origin'
                      id={field.name}
                      value={field.state.value}
                      invalid={invalid}
                      onSelect={(item) => field.handleChange(item.iata_code || '')}
                    />
                    {invalid && (
                      <FieldError id={`${field.name}-error`} errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            />
            <form.Field
              name='destination'
              children={(field) => {
                const invalid = field.state.meta.isTouched && field.state.meta.errors.length > 0;
                return (
                  <Field data-invalid={invalid}>
                    <FieldLabel htmlFor={field.name}>Destination *</FieldLabel>
                    <LookupSelect
                      kind='airports'
                      label='Destination'
                      id={field.name}
                      value={field.state.value}
                      invalid={invalid}
                      onSelect={(item) => field.handleChange(item.iata_code || '')}
                    />
                    {invalid && (
                      <FieldError id={`${field.name}-error`} errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            />
            <form.Field
              name='carrier'
              children={(field) => {
                const invalid = field.state.meta.isTouched && field.state.meta.errors.length > 0;
                return (
                  <Field data-invalid={invalid}>
                    <FieldLabel htmlFor={field.name}>Carrier *</FieldLabel>
                    <LookupSelect
                      kind='airlines'
                      label='Carrier'
                      id={field.name}
                      value={field.state.value}
                      invalid={invalid}
                      onSelect={(item) => field.handleChange(item.code || item.iata_code || '')}
                    />
                    {invalid && (
                      <FieldError id={`${field.name}-error`} errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            />
            <form.Field
              name='group_country'
              children={(field) => {
                const invalid = field.state.meta.isTouched && field.state.meta.errors.length > 0;
                return (
                  <Field data-invalid={invalid}>
                    <FieldLabel htmlFor={field.name}>Group country *</FieldLabel>
                    <LookupSelect
                      kind='countries'
                      label='Group country'
                      id={field.name}
                      value={field.state.value}
                      displayLabel={flight?.group_country_name}
                      invalid={invalid}
                      onSelect={(item) => field.handleChange(String(item.id))}
                    />
                    {invalid && (
                      <FieldError id={`${field.name}-error`} errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            />
            <form.AppField
              name='flight_number'
              children={(field) => (
                <field.TextField label='Flight number' required placeholder='e.g. BG 147' />
              )}
            />
            <form.AppField
              name='departure_time'
              children={(field) => (
                <field.TextField label='Departure time' type='time' step='1' required />
              )}
            />
            <form.Field
              name='departure_time_zone'
              children={(field) => {
                const invalid = field.state.meta.isTouched && field.state.meta.errors.length > 0;
                return (
                  <Field data-invalid={invalid}>
                    <FieldLabel htmlFor={field.name}>Departure time zone *</FieldLabel>
                    <TimeZoneSelect
                      label='Departure time zone'
                      id={field.name}
                      invalid={invalid}
                      value={field.state.value}
                      onChange={field.handleChange}
                    />
                    {invalid && (
                      <FieldError id={`${field.name}-error`} errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            />
            <form.AppField
              name='arrival_time'
              children={(field) => (
                <field.TextField label='Arrival time' type='time' step='1' required />
              )}
            />
            <form.Field
              name='arrival_time_zone'
              children={(field) => {
                const invalid = field.state.meta.isTouched && field.state.meta.errors.length > 0;
                return (
                  <Field data-invalid={invalid}>
                    <FieldLabel htmlFor={field.name}>Arrival time zone *</FieldLabel>
                    <TimeZoneSelect
                      label='Arrival time zone'
                      id={field.name}
                      invalid={invalid}
                      value={field.state.value}
                      onChange={field.handleChange}
                    />
                    {invalid && (
                      <FieldError id={`${field.name}-error`} errors={field.state.meta.errors} />
                    )}
                  </Field>
                );
              }}
            />
          </fieldset>
          <div className='flex justify-end gap-2'>
            <Button type='button' size='sm' variant='outline' disabled={busy} onClick={onClose}>
              Cancel
            </Button>
            <LoadingButton type='submit' size='sm' loading={busy}>
              {flight ? 'Update group flight' : 'Add group flight'}
            </LoadingButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
