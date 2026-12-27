'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useAppForm } from '@/lib/form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { isSessionExpired } from '@/lib/auth/session-expiry';
import { inputDateTime, overdraftMoney } from '@/features/agency-overdraft/utils';
import { requestQueries, requestMutations } from '../api/queries';
import { decisionOptions, type OverdraftRequest } from '../api/types';
import { requestSchema } from '../schema';
const formSchema = requestSchema.extend({
  admin_note: requestSchema.shape.admin_note.removeDefault()
});
export function ReviewRequest({
  data,
  email,
  onClose
}: {
  data: OverdraftRequest;
  email: string;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const [channel, setChannel] = useState('email');
  const [sent, setSent] = useState(false);
  const mutation = useMutation({
    ...requestMutations.update(),
    onSuccess: (result) => {
      toast.success(result.message || 'Request updated');
      onClose();
    },
    onError: (error) => toast.error(error.message),
    onSettled: (_result, error) => {
      if (!isSessionExpired(error))
        return Promise.all([
          client.invalidateQueries({ queryKey: requestQueries.all() }),
          client.invalidateQueries({ queryKey: ['agency-overdraft'] }),
          client.invalidateQueries({ queryKey: ['agency'] }),
          client.invalidateQueries({ queryKey: ['overview'] })
        ]);
    }
  });
  const otp = useMutation({
    ...requestMutations.otp(),
    onSuccess: (result) => {
      setSent(true);
      toast.success(result.message || 'OTP sent');
    },
    onError: (error) => toast.error(error.message)
  });
  const initialStatus =
    requestSchema.shape.status.options.find((status) => status === data.status) || 'APPROVED';
  const form = useAppForm({
    defaultValues: {
      status: data.status === 'PENDING' ? 'APPROVED' : initialStatus,
      type: data.type || 'TEMPORARY',
      expiry_date: inputDateTime(data.expiry_date),
      admin_note: data.admin_note || '',
      OTP: ''
    },
    validators: { onSubmit: formSchema },
    onSubmit: async ({ value }) => {
      if (!sent || mutation.isPending) return;
      const body = requestSchema.parse({
        ...value,
        expiry_date: new Date(value.expiry_date).toISOString(),
        admin_note: value.admin_note || ''
      });
      await mutation.mutateAsync({ id: data.id, body }).catch(() => {});
    }
  });
  const busy = mutation.isPending || otp.isPending;
  const types =
    data.type && data.type !== 'TEMPORARY'
      ? [
          { value: data.type, label: data.type + ' (current)' },
          { value: 'TEMPORARY', label: 'Temporary' }
        ]
      : [{ value: 'TEMPORARY', label: 'Temporary' }];
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-[540px]'>
        <DialogHeader>
          <DialogTitle>Evaluate overdraft request #{data.id}</DialogTitle>
          <DialogDescription>
            {data.agency_name || 'Agency #' + data.agency_id}
            {data.requested_amount != null ? ' | ' + overdraftMoney(data.requested_amount) : ''}
          </DialogDescription>
        </DialogHeader>
        {data.agent_note && (
          <div className='rounded-md bg-muted/40 px-3 py-2 text-xs'>
            <p className='mb-1 text-muted-foreground'>Agent note</p>
            <p className='break-words'>{data.agent_note}</p>
          </div>
        )}
        <form
          className='space-y-3'
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <fieldset
            disabled={busy}
            className='grid grid-cols-1 gap-3 sm:grid-cols-2 [&_[data-slot=field-label]]:text-xs [&_[data-slot=select-trigger]]:h-8 [&_[data-slot=select-trigger]]:w-full [&_[data-slot=select-trigger]]:text-xs [&_input]:h-8 [&_input]:text-xs'
          >
            <form.AppField
              name='status'
              children={(field) => (
                <field.SelectField label='Decision' required options={decisionOptions} />
              )}
            />
            <form.AppField
              name='type'
              children={(field) => <field.SelectField label='Type' required options={types} />}
            />
            <div className='sm:col-span-2'>
              <form.AppField
                name='expiry_date'
                children={(field) => (
                  <field.TextField label='Expiry date & time' type='datetime-local' required />
                )}
              />
            </div>
            <div className='sm:col-span-2'>
              <form.AppField
                name='admin_note'
                children={(field) => (
                  <field.TextareaField
                    label='Admin note'
                    rows={2}
                    placeholder='Reason for approval or rejection'
                  />
                )}
              />
            </div>
            <div className='space-y-2 rounded-md border bg-muted/30 p-3 sm:col-span-2'>
              <div className='flex items-center justify-between gap-2'>
                <p className='text-xs font-medium'>OTP verification</p>
                <LoadingButton
                  type='button'
                  size='xs'
                  variant='outline'
                  loading={otp.isPending}
                  disabled={mutation.isPending || !email}
                  onClick={() => {
                    if (!busy) otp.mutate({ email, bySMS: channel === 'sms' });
                  }}
                >
                  {sent ? 'Resend OTP' : 'Send OTP'}
                </LoadingButton>
              </div>
              <RadioGroup
                aria-label='Send OTP via'
                value={channel}
                onValueChange={setChannel}
                disabled={busy || sent}
                className='flex gap-4'
              >
                <div className='flex items-center gap-1.5'>
                  <RadioGroupItem value='email' id='request-otp-email' />
                  <Label htmlFor='request-otp-email' className='text-xs'>
                    Email
                  </Label>
                </div>
                <div className='flex items-center gap-1.5'>
                  <RadioGroupItem value='sms' id='request-otp-sms' />
                  <Label htmlFor='request-otp-sms' className='text-xs'>
                    SMS
                  </Label>
                </div>
              </RadioGroup>
              <form.AppField
                name='OTP'
                children={(field) => (
                  <field.TextField
                    label='OTP'
                    required
                    inputMode='numeric'
                    maxLength={6}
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
              disabled={!sent || otp.isPending}
            >
              Confirm update
            </LoadingButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
