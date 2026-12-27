'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAppForm } from '@/lib/form';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Label } from '@/components/ui/label';
import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { PaginatedAgencySelect } from '@/features/flight-booking/components/lookups';
import { isSessionExpired } from '@/lib/auth/session-expiry';
import { overdraftMutations, overdraftQueries } from '../api/queries';
import { createSchema, updateSchema } from '../schema';
import { editStatusOptions, type Overdraft } from '../api/types';
import { inputDateTime } from '../utils';
export function OverdraftForm({
  data,
  email,
  onClose
}: {
  data?: Overdraft;
  email: string;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const [channel, setChannel] = useState('email');
  const [otpSent, setOtpSent] = useState(false);
  const mutation = useMutation({
    ...overdraftMutations.save(),
    onSuccess: (result) => {
      toast.success(result.message || 'Overdraft saved');
      onClose();
    },
    onError: (error) => toast.error(error.message),
    onSettled: (_result, error) => {
      if (!isSessionExpired(error))
        return Promise.all([
          client.invalidateQueries({ queryKey: overdraftQueries.all() }),
          client.invalidateQueries({ queryKey: ['agency'] }),
          client.invalidateQueries({ queryKey: ['overview'] })
        ]);
    }
  });
  const otp = useMutation({
    ...overdraftMutations.otp(),
    onSuccess: (result) => {
      setOtpSent(true);
      toast.success(result.message || 'OTP sent');
    },
    onError: (error) => toast.error(error.message)
  });
  const date = z
    .string()
    .min(1, 'Choose a date and time')
    .refine((value) => Number.isFinite(new Date(value).getTime()), 'Enter a valid date');
  const schema = z
    .object({
      agency_id: z.string(),
      limit_amount: z
        .string()
        .min(1, 'Enter the overdraft limit')
        .refine(
          (value) => Number.isFinite(Number(value)) && Number(value) >= 0,
          'Limit cannot be negative'
        ),
      type: z.literal('TEMPORARY'),
      status: z.string().min(1, 'Choose a status'),
      start_date: date,
      expiry_date: date,
      notes: z.string(),
      OTP: z.string().min(6, 'Enter an OTP of at least 6 characters')
    })
    .superRefine((value, ctx) => {
      if (!data && !Number(value.agency_id))
        ctx.addIssue({ code: 'custom', path: ['agency_id'], message: 'Choose an agency' });
      if (new Date(value.expiry_date) < new Date(value.start_date))
        ctx.addIssue({
          code: 'custom',
          path: ['expiry_date'],
          message: 'Expiry must be on or after the start date'
        });
    });
  const form = useAppForm({
    defaultValues: {
      agency_id: data ? String(data.agency_id) : '',
      limit_amount: data ? String(data.limit_amount) : '',
      type: 'TEMPORARY' as const,
      status: data?.status || 'ACTIVE',
      start_date: inputDateTime(data?.start_date),
      expiry_date: inputDateTime(data?.expiry_date),
      notes: data?.notes || '',
      OTP: ''
    },
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      if (mutation.isPending || !otpSent) return;
      const values = {
        status: value.status,
        limit_amount: Number(value.limit_amount),
        start_date: new Date(value.start_date).toISOString(),
        expiry_date: new Date(value.expiry_date).toISOString(),
        notes: value.notes || '',
        OTP: value.OTP
      };
      if (data)
        await mutation
          .mutateAsync({ id: data.id, body: updateSchema.parse(values) })
          .catch(() => {});
      else
        await mutation
          .mutateAsync({
            body: createSchema.parse({
              ...values,
              agency_id: Number(value.agency_id),
              type: 'TEMPORARY'
            })
          })
          .catch(() => {});
    }
  });
  const statuses =
    data && !editStatusOptions.some((option) => option.value === data.status)
      ? [{ value: data.status, label: data.status + ' (current)' }, ...editStatusOptions]
      : editStatusOptions;
  const busy = mutation.isPending || otp.isPending;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-[560px]'>
        <DialogHeader>
          <DialogTitle>
            {data ? 'Edit overdraft #' + data.id : 'Create overdraft limit'}
          </DialogTitle>
          <DialogDescription>
            {data
              ? data.agency_name || 'Agency #' + data.agency_id
              : 'Choose an agency and set its overdraft allowance.'}
          </DialogDescription>
        </DialogHeader>
        <form
          className='space-y-3'
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <fieldset
            disabled={busy}
            className='grid grid-cols-1 gap-3 sm:grid-cols-2 [&_[data-slot=field-label]]:text-xs [&_input]:h-8 [&_input]:text-xs [&_[data-slot=select-trigger]]:h-8 [&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:text-xs'
          >
            {!data && (
              <form.Field
                name='agency_id'
                children={(field) => (
                  <Field data-invalid={field.state.meta.errors.length > 0}>
                    <FieldLabel>Agency *</FieldLabel>
                    <div className='[&_button]:h-8 [&_button]:text-xs'>
                      <PaginatedAgencySelect
                        value={field.state.value}
                        onChange={(value) => {
                          field.handleChange(value);
                          field.handleBlur();
                        }}
                      />
                    </div>
                    {field.state.meta.errors.length > 0 && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )}
              />
            )}
            <form.AppField
              name='limit_amount'
              children={(field) => (
                <field.TextField
                  label='Limit amount (BDT)'
                  required
                  inputMode='decimal'
                  placeholder='150000'
                />
              )}
            />
            {!data && (
              <form.AppField
                name='type'
                children={(field) => (
                  <field.SelectField
                    label='Type'
                    required
                    options={[{ value: 'TEMPORARY', label: 'Temporary' }]}
                  />
                )}
              />
            )}
            <form.AppField
              name='status'
              children={(field) => <field.SelectField label='Status' required options={statuses} />}
            />
            <form.AppField
              name='start_date'
              children={(field) => (
                <field.TextField label='Start date & time' type='datetime-local' required />
              )}
            />
            <form.AppField
              name='expiry_date'
              children={(field) => (
                <field.TextField label='Expiry date & time' type='datetime-local' required />
              )}
            />
            <div className='sm:col-span-2'>
              <form.AppField
                name='notes'
                children={(field) => <field.TextareaField label='Notes' rows={2} />}
              />
            </div>
            <div className='space-y-2 rounded-md border bg-muted/30 p-3 sm:col-span-2'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <p className='text-xs font-medium'>OTP verification</p>
                <LoadingButton
                  type='button'
                  size='xs'
                  variant='outline'
                  loading={otp.isPending}
                  disabled={mutation.isPending || !email}
                  onClick={() => {
                    if (!busy) otp.mutate({ email, bySMS: !data && channel === 'sms' });
                  }}
                >
                  {otpSent ? 'Resend OTP' : 'Send OTP'}
                </LoadingButton>
              </div>
              {!data ? (
                <RadioGroup
                  aria-label='Send OTP via'
                  value={channel}
                  disabled={busy || otpSent}
                  onValueChange={setChannel}
                  className='flex gap-4'
                >
                  <div className='flex items-center gap-1.5'>
                    <RadioGroupItem id='overdraft-email' value='email' />
                    <Label htmlFor='overdraft-email' className='text-xs'>
                      Email
                    </Label>
                  </div>
                  <div className='flex items-center gap-1.5'>
                    <RadioGroupItem id='overdraft-sms' value='sms' />
                    <Label htmlFor='overdraft-sms' className='text-xs'>
                      SMS
                    </Label>
                  </div>
                </RadioGroup>
              ) : (
                <p className='text-[11px] text-muted-foreground'>OTP will be sent to {email}.</p>
              )}
              <form.AppField
                name='OTP'
                children={(field) => (
                  <field.TextField
                    label='OTP'
                    required
                    inputMode='numeric'
                    autoComplete='one-time-code'
                    placeholder='Enter OTP'
                  />
                )}
              />
            </div>
          </fieldset>
          <div className='flex justify-end gap-2'>
            <Button type='button' size='sm' variant='outline' disabled={busy} onClick={onClose}>
              Cancel
            </Button>
            <LoadingButton
              type='submit'
              size='sm'
              loading={mutation.isPending}
              disabled={!otpSent || otp.isPending}
            >
              {data ? 'Save changes' : 'Create overdraft'}
            </LoadingButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
