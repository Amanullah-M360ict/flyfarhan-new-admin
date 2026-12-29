'use client';
import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAppForm } from '@/lib/form';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { accountsMutations, accountsQueries } from '../api/queries';
import { accountTypes, type Account } from '../api/types';
import { accountFormSchema, type AccountFormValues } from '../schema';
import { buildAccountFormData } from '../api/form-data';
import { AccountImageField } from './account-image-field';
const requiredClass =
  "[&_label]:after:ml-0.5 [&_label]:after:text-destructive [&_label]:after:content-['*']";
export function AccountFormDialog({
  account,
  onClose
}: {
  account?: Account;
  onClose: () => void;
}) {
  const client = useQueryClient(),
    submitting = useRef(false);
  const mutation = useMutation({
    ...accountsMutations.save(),
    onSuccess: (result) => {
      toast.success(result.message || (account ? 'Account updated' : 'Account created'));
      onClose();
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => client.invalidateQueries({ queryKey: accountsQueries.all() })
  });
  const defaults: AccountFormValues = {
    type: account?.type ?? 'BANK',
    account_name: account?.account_name ?? '',
    account_number: account?.account_number ?? '',
    bank_name: account?.bank_name ?? '',
    branch_name: account?.branch_name ?? '',
    routing_number: account?.routing_number ?? '',
    is_active: account?.is_active ?? true,
    logo: [],
    qr_code: []
  };
  const form = useAppForm({
    defaultValues: defaults,
    validators: { onSubmit: accountFormSchema },
    onSubmit: async ({ value }) => {
      if (submitting.current) return;
      submitting.current = true;
      try {
        await mutation
          .mutateAsync({ id: account?.id, payload: buildAccountFormData(value, !!account) })
          .catch(() => {});
      } finally {
        submitting.current = false;
      }
    }
  });
  const text = (
    name: 'account_name' | 'account_number' | 'bank_name' | 'branch_name' | 'routing_number',
    label: string
  ) => (
    <div className={requiredClass}>
      <form.AppField
        name={name}
        children={(field) => (
          <field.TextField label={label} disabled={!!account && name === 'account_number'} />
        )}
      />
    </div>
  );
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submitting.current) onClose();
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-[560px]'>
        <DialogHeader>
          <DialogTitle>{account ? 'Edit account' : 'Add account'}</DialogTitle>
          <DialogDescription>
            {account
              ? 'Update account details and active status. Type and account number cannot be changed.'
              : 'Create a bank, cash or mobile banking account.'}
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className='space-y-4 text-xs [&_label]:text-xs [&_input]:text-xs'
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <fieldset disabled={mutation.isPending} className='space-y-4'>
            <div className='grid gap-3 sm:grid-cols-2'>
              {account ? (
                <div className='space-y-1.5'>
                  <Label htmlFor='account-type'>Account type</Label>
                  <Input
                    id='account-type'
                    value={
                      accountTypes.find((type) => type.value === account.type)?.label ??
                      account.type
                    }
                    readOnly
                  />
                </div>
              ) : (
                <div className={requiredClass}>
                  <form.AppField
                    name='type'
                    children={(field) => (
                      <field.SelectField label='Account type' options={[...accountTypes]} />
                    )}
                  />
                </div>
              )}
              {text('account_name', 'Account name')}
              <form.Subscribe
                selector={(state) => state.values.type}
                children={(type) => (
                  <>
                    {type !== 'CASH' && text('account_number', 'Account number')}
                    {type === 'BANK' && text('bank_name', 'Bank name')}
                    {text('branch_name', 'Branch name')}
                    {type === 'BANK' && text('routing_number', 'Routing number')}
                  </>
                )}
              />
            </div>
            <div className='space-y-3 rounded-lg border bg-muted/20 p-3'>
              <form.Field
                name='logo'
                children={(field) => (
                  <AccountImageField
                    label='Logo'
                    files={field.state.value}
                    onChange={field.handleChange}
                    existing={account?.logo}
                    disabled={mutation.isPending}
                  />
                )}
              />
              <form.Subscribe
                selector={(state) => state.values.type}
                children={(type) =>
                  type === 'MFS' ? (
                    <form.Field
                      name='qr_code'
                      children={(field) => (
                        <AccountImageField
                          label='QR code'
                          files={field.state.value}
                          onChange={field.handleChange}
                          existing={account?.qr_code}
                          disabled={mutation.isPending}
                        />
                      )}
                    />
                  ) : null
                }
              />
            </div>
            <form.AppField
              name='is_active'
              children={(field) => (
                <field.SwitchField
                  label='Active status'
                  description='Allow this account to be used for deposits.'
                />
              )}
            />
            <div className='flex justify-end gap-2 border-t pt-3'>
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
                {account ? 'Save changes' : 'Create account'}
              </LoadingButton>
            </div>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
