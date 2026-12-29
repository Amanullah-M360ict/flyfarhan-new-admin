'use client';
import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAppForm } from '@/lib/form';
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
import { overdraftMoney } from '@/features/agency-overdraft/utils';
import { depositMutations, depositQueries } from '../api/queries';
import { depositDecisionSchema, depositReviewFormSchema, type DepositDecision } from '../schema';
import type { DepositRequest } from '../api/types';
const required =
  "[&_label]:after:ml-0.5 [&_label]:after:text-destructive [&_label]:after:content-['*']";
export function DepositReviewDialog({
  request,
  onClose
}: {
  request: DepositRequest;
  onClose: () => void;
}) {
  const client = useQueryClient(),
    submitting = useRef(false),
    sending = useRef(false);
  const [channel, setChannel] = useState('email'),
    [sent, setSent] = useState(false);
  const mutation = useMutation({
    ...depositMutations.update(),
    onSuccess: (result) => {
      toast.success(result.message || 'Deposit request updated');
      onClose();
    },
    onError: (error) => toast.error(error.message),
    onSettled: (_data, error) => {
      if (!isSessionExpired(error))
        return Promise.all(
          [depositQueries.all(), ['agency'], ['overview'], ['accounts']].map((queryKey) =>
            client.invalidateQueries({ queryKey })
          )
        );
    }
  });
  const otp = useMutation({
    ...depositMutations.otp(),
    onSuccess: (result) => {
      setSent(true);
      form.setFieldValue('OTP', '');
      toast.success(result.message || 'OTP sent');
    },
    onError: (error) => toast.error(error.message)
  });
  const defaults: DepositDecision = {
    status: request.status === 'REJECTED' ? 'REJECTED' : 'APPROVED',
    admin_note: request.admin_note || '',
    OTP: ''
  };
  const form = useAppForm({
    defaultValues: defaults,
    validators: { onSubmit: depositReviewFormSchema },
    onSubmit: async ({ value }) => {
      if (!sent || submitting.current || sending.current) return;
      submitting.current = true;
      try {
        await mutation
          .mutateAsync({ id: request.id, body: depositDecisionSchema.parse(value) })
          .catch(() => {});
      } finally {
        submitting.current = false;
      }
    }
  });
  const busy = mutation.isPending || otp.isPending;
  const send = async () => {
    if (submitting.current || sending.current) return;
    sending.current = true;
    try {
      await otp.mutateAsync(channel === 'sms').catch(() => {});
    } finally {
      sending.current = false;
    }
  };
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submitting.current && !sending.current) onClose();
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>Review deposit #{request.id}</DialogTitle>
          <DialogDescription>
            {request.agency_info?.name || 'Agency #' + request.agency_id} ?{' '}
            {overdraftMoney(request.amount)}
          </DialogDescription>
        </DialogHeader>
        <div className='flex flex-wrap justify-between gap-2 rounded-md bg-muted/40 px-3 py-2 text-xs'>
          <span>Current: {request.status}</span>
          <span>{request.deposit_type}</span>
        </div>
        <form
          noValidate
          className='space-y-3 text-xs [&_label]:text-xs [&_input]:text-xs'
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <fieldset disabled={busy} className='space-y-3'>
            <div className={required}>
              <form.AppField
                name='status'
                children={(field) => (
                  <field.SelectField
                    label='Decision'
                    options={[
                      { value: 'APPROVED', label: 'Approve' },
                      { value: 'REJECTED', label: 'Reject' }
                    ]}
                  />
                )}
              />
            </div>
            <form.AppField
              name='admin_note'
              children={(field) => (
                <field.TextareaField label='Admin note' rows={2} placeholder='Optional note' />
              )}
            />
            <section className='space-y-3 rounded-lg border bg-muted/20 p-3'>
              <div className='flex items-center justify-between gap-2'>
                <h3 className='text-xs font-medium'>OTP verification</h3>
                <LoadingButton
                  type='button'
                  size='xs'
                  variant='outline'
                  loading={otp.isPending}
                  disabled={mutation.isPending}
                  onClick={() => void send()}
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
                {['email', 'sms'].map((value) => (
                  <div key={value} className='flex items-center gap-1.5'>
                    <RadioGroupItem id={'deposit-otp-' + value} value={value} />
                    <Label htmlFor={'deposit-otp-' + value} className='text-xs'>
                      {value === 'email' ? 'Email' : 'SMS'}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
              <p className='text-xs text-muted-foreground'>
                An OTP is sent to your registered {channel === 'sms' ? 'phone number' : 'email'}.
              </p>
              <div className={required}>
                <form.AppField
                  name='OTP'
                  children={(field) => (
                    <field.TextField
                      label='OTP'
                      autoComplete='one-time-code'
                      placeholder='Enter verification OTP'
                      disabled={!sent}
                    />
                  )}
                />
              </div>
            </section>
          </fieldset>
          <div className='flex justify-end gap-2 border-t pt-3'>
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
