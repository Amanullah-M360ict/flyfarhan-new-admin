'use client';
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
import { inputDateTime } from '@/features/agency-overdraft/utils';
import { b2cQueries, invalidateB2cBookings } from '../api/queries';
import { b2cRequest } from '../api/service';
import type { TB2CFlightBookingDetails } from '../api/types';
import { bookingUpdateSchema, buildBookingUpdate, fareFields } from '../update';
export function UpdateBooking({
  data,
  onClose
}: {
  data: TB2CFlightBookingDetails;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const providers = useQuery(b2cQueries.providers());
  const locked = ['issued', 'booking-cancelled'].includes(data.booking_status);
  const mutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      b2cRequest('/' + data.id, { method: 'POST', body: JSON.stringify(body) }),
    onSuccess: async (result) => {
      toast.success(result.message || 'Booking updated');
      onClose();
      await invalidateB2cBookings(client);
    },
    onError: (error) => toast.error(error.message)
  });
  const form = useAppForm({
    defaultValues: {
      new_pnr: data.pnr_code || '',
      new_provider_booking_ref: String(data.api_booking_id ?? ''),
      new_provider: data.api || '',
      remarks: data.remarks || '',
      booking_status: data.booking_status || 'pending',
      ticket_issue_last_time: inputDateTime(data.ticket_issue_last_time),
      root_fare: {
        base_fare: data.pricing?.base_fare?.toString() ?? '',
        total_tax: data.pricing?.total_tax?.toString() ?? '',
        discount: data.pricing?.total_discount?.toString() ?? '',
        convenience_fee: data.pricing?.total_convenience_fee?.toString() ?? '',
        ait: data.pricing?.ait?.toString() ?? '',
        vendor_total: data.pricing?.vendor_amount?.toString() ?? ''
      },
      tickets: (data.traveler ?? []).map((t) => ({
        passenger_id: String(t.id),
        ticket_number: t.ticket_number || '',
        fare: {
          base_fare: t.fare?.base_fare?.toString() ?? '',
          total_tax: t.fare?.total_tax?.toString() ?? '',
          discount: t.fare?.discount?.toString() ?? '',
          convenience_fee: t.fare?.convenience_fee?.toString() ?? '',
          ait: t.fare?.ait?.toString() ?? '0',
          vendor_total: t.fare?.vendor_total?.toString() ?? '0'
        }
      }))
    },
    validators: { onSubmit: bookingUpdateSchema },
    onSubmit: async ({ value }) => {
      if (!mutation.isPending)
        await mutation.mutateAsync(buildBookingUpdate(value, data)).catch(() => {});
    }
  });
  const providerOptions = [
    ...new Set([data.api, ...(providers.data?.data ?? []).map((p) => p.api)].filter(Boolean))
  ].map((value) => ({ value, label: value, disabled: locked }));
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-[1100px]'>
        <DialogHeader>
          <DialogTitle>Update B2C flight booking</DialogTitle>
          <DialogDescription>
            #{data.id} | {data.pnr_code} | {data.route}
          </DialogDescription>
        </DialogHeader>
        <form
          className='space-y-4'
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
        >
          <fieldset
            disabled={mutation.isPending}
            className='space-y-4 [&_[data-slot=field-label]]:text-xs [&_input]:h-8 [&_input]:text-xs [&_[data-slot=select-trigger]]:w-full'
          >
            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
              <form.AppField
                name='new_pnr'
                children={(field) => <field.TextField label='New PNR' disabled={locked} />}
              />
              <form.AppField
                name='new_provider_booking_ref'
                children={(field) => <field.TextField label='Provider booking ID' />}
              />
              <form.AppField
                name='new_provider'
                children={(field) => (
                  <field.SelectField label='PNR provider' options={providerOptions} />
                )}
              />
              <form.AppField
                name='booking_status'
                children={(field) => (
                  <field.SelectField
                    label='Booking status'
                    required
                    options={[
                      { value: 'pending', label: 'Pending', disabled: true },
                      { value: 'booked', label: 'Booked', disabled: locked },
                      { value: 'processing', label: 'In process', disabled: locked },
                      { value: 'issued', label: 'Ticketed', disabled: locked },
                      { value: 'booking-cancelled', label: 'Cancelled', disabled: locked }
                    ]}
                  />
                )}
              />
              <form.AppField
                name='ticket_issue_last_time'
                children={(field) => (
                  <field.TextField label='Ticket issue last time' type='datetime-local' />
                )}
              />
              <form.AppField
                name='remarks'
                children={(field) => <field.TextareaField label='Remarks' rows={2} />}
              />
            </div>
            <section className='space-y-2 rounded-lg border p-3'>
              <h3 className='text-xs font-semibold'>Total pricing</h3>
              <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6'>
                {fareFields.map((f) => (
                  <form.AppField
                    key={f.name}
                    name={`root_fare.${f.name}`}
                    children={(field) => (
                      <field.TextField
                        label={f.label}
                        inputMode='decimal'
                        required={f.name === 'base_fare' || f.name === 'total_tax'}
                      />
                    )}
                  />
                ))}
              </div>
            </section>
            {data.traveler?.map((traveler, index) => (
              <section key={traveler.id} className='space-y-3 rounded-lg border p-3'>
                <h3 className='text-xs font-semibold'>
                  {traveler.reference || traveler.title} {traveler.first_name} {traveler.last_name}{' '}
                  <span className='font-normal text-muted-foreground'>
                    | {traveler.type} | {traveler.passport_number}
                  </span>
                </h3>
                <form.AppField
                  name={`tickets[${index}].ticket_number`}
                  children={(field) => <field.TextField label='Ticket number' />}
                />
                <div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6'>
                  {fareFields.map((f) => (
                    <form.AppField
                      key={f.name}
                      name={`tickets[${index}].fare.${f.name}`}
                      children={(field) => (
                        <field.TextField
                          label={f.label}
                          inputMode='decimal'
                          required={f.name === 'base_fare' || f.name === 'total_tax'}
                        />
                      )}
                    />
                  ))}
                </div>
              </section>
            ))}
          </fieldset>
          {providers.isError && (
            <p className='text-xs text-destructive'>
              Provider options could not load.{' '}
              <Button
                type='button'
                size='xs'
                variant='outline'
                onClick={() => void providers.refetch()}
              >
                Retry
              </Button>
            </p>
          )}
          <div className='flex justify-end gap-2'>
            <Button
              type='button'
              size='sm'
              variant='outline'
              disabled={mutation.isPending}
              onClick={onClose}
            >
              Cancel
            </Button>
            <LoadingButton type='submit' size='sm' loading={mutation.isPending}>
              Save booking
            </LoadingButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
