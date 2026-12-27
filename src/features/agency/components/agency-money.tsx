'use client';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { toast } from 'sonner';
import { useAppForm } from '@/lib/form';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { useAgencyAccess } from '../hooks/use-agency-access';
import { agencyRequest, invalidateAgencies } from '../api/service';
const schema = z.object({
  type: z.enum(['credit', 'debit']),
  amount: z
    .string()
    .refine(
      (v) => Number.isFinite(Number(v)) && Number(v) > 0,
      'Enter an amount greater than zero'
    ),
  ref: z.string(),
  details: z.string().max(500),
  OTP: z.string().regex(/^\d{6}$/, 'Enter the six-digit OTP')
});
const money = (n: number) =>
  'BDT ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export function AgencyMoney({
  agencyId,
  balance,
  onClose
}: {
  agencyId: number;
  balance: string | number;
  onClose: () => void;
}) {
  const { profile } = useAgencyAccess();
  const client = useQueryClient();
  const [bySMS, setBySMS] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const otp = useMutation({
    mutationFn: () =>
      agencyRequest('/otp', {
        method: 'POST',
        body: JSON.stringify({ email: profile?.email, type: 'agency_deposit', bySMS })
      }),
    onSuccess: (result) => {
      setOtpSent(true);
      toast.success(result.message || 'OTP sent');
    },
    onError: (error) => toast.error(error.message)
  });
  const mutation = useMutation({
    mutationFn: (value: z.infer<typeof schema>) =>
      agencyRequest('/deposit', {
        method: 'POST',
        body: JSON.stringify({
          ...value,
          agency_id: agencyId,
          amount: Number(value.amount),
          ref: value.ref || undefined
        })
      }),
    onSuccess: async (result) => {
      toast.success(result.message || 'Balance updated');
      onClose();
      await invalidateAgencies(client);
    },
    onError: (error) => toast.error(error.message)
  });
  const form = useAppForm({
    defaultValues: { type: 'credit', amount: '', ref: '', details: '', OTP: '' } as z.infer<
      typeof schema
    >,
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      if (!mutation.isPending) await mutation.mutateAsync(value).catch(() => {});
    }
  });
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending && !otp.isPending) onClose();
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-[540px]'>
        <DialogHeader>
          <DialogTitle>Agency balance adjustment</DialogTitle>
          <DialogDescription>Agency #{agencyId}</DialogDescription>
        </DialogHeader>
        <form
          className='space-y-4'
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
        >
          <fieldset disabled={mutation.isPending} className='space-y-3'>
            <form.AppField
              name='type'
              children={(field) => (
                <field.SelectField
                  label='Transaction type'
                  required
                  options={[
                    { value: 'credit', label: 'Credit' },
                    { value: 'debit', label: 'Debit' }
                  ]}
                />
              )}
            />
            <form.AppField
              name='amount'
              children={(field) => <field.TextField label='Amount' required inputMode='decimal' />}
            />
            <form.Subscribe
              selector={(state) => [state.values.type, state.values.amount]}
              children={([type, amount]) => (
                <div className='grid grid-cols-2 gap-2 rounded-md bg-muted p-3 text-sm'>
                  <div>
                    <p className='text-xs text-muted-foreground'>Previous balance</p>
                    {money(Number(balance) || 0)}
                  </div>
                  <div>
                    <p className='text-xs text-muted-foreground'>New balance</p>
                    {money(
                      (Number(balance) || 0) + (type === 'credit' ? 1 : -1) * (Number(amount) || 0)
                    )}
                  </div>
                </div>
              )}
            />
            <form.AppField name='ref' children={(field) => <field.TextField label='Reference' />} />
            <form.AppField
              name='details'
              children={(field) => <field.TextareaField label='Details' maxLength={500} />}
            />
            <div className='flex items-center gap-3'>
              <label className='flex items-center gap-2 text-sm'>
                <input
                  type='checkbox'
                  checked={bySMS}
                  disabled={otp.isPending}
                  onChange={(e) => {
                    setBySMS(e.target.checked);
                    setOtpSent(false);
                  }}
                />
                Send OTP by SMS
              </label>
              <LoadingButton
                type='button'
                size='sm'
                variant='outline'
                loading={otp.isPending}
                disabled={!profile?.email}
                onClick={() => {
                  if (!otp.isPending) otp.mutate();
                }}
              >
                {otpSent ? 'Resend OTP' : 'Send OTP'}
              </LoadingButton>
            </div>
            <form.AppField
              name='OTP'
              children={(field) => (
                <field.TextField
                  label='OTP'
                  required
                  inputMode='numeric'
                  maxLength={6}
                  autoComplete='one-time-code'
                />
              )}
            />
          </fieldset>
          <div className='flex justify-end gap-2'>
            <Button
              type='button'
              variant='outline'
              disabled={mutation.isPending || otp.isPending}
              onClick={onClose}
            >
              Cancel
            </Button>
            <LoadingButton
              type='submit'
              loading={mutation.isPending}
              disabled={!otpSent || otp.isPending}
            >
              Confirm adjustment
            </LoadingButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
