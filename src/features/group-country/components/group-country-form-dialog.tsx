'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAppForm } from '@/lib/form';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { groupCountryMutations, groupCountryQueries } from '../api/queries';
import type { GroupCountry } from '../api/types';
import { groupCountrySchema } from '../schema';

export function GroupCountryFormDialog({
  country,
  onClose
}: {
  country?: GroupCountry;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const mutation = useMutation({
    ...groupCountryMutations.save(),
    onSuccess: (result) => {
      toast.success(result.message || (country ? 'Group country updated' : 'Group country added'));
      onClose();
    },
    onError: (error) => toast.error(error.message),
    onSettled: () => client.invalidateQueries({ queryKey: groupCountryQueries.all() })
  });
  const form = useAppForm({
    defaultValues: {
      name: country?.name ?? '',
      status: country?.status === false ? 'false' : 'true'
    },
    validators: { onSubmit: groupCountrySchema },
    onSubmit: async ({ value }) => {
      if (mutation.isPending) return;
      const payload = {
        name: value.name.trim(),
        ...(country ? { status: value.status } : {})
      };
      await mutation.mutateAsync({ id: country?.id, payload }).catch(() => {});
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
      <DialogContent className='sm:max-w-[440px]'>
        <DialogHeader>
          <DialogTitle>{country ? 'Update group country' : 'Add group country'}</DialogTitle>
          <DialogDescription>
            {country ? 'Edit the group country settings.' : 'Add a country for group fares.'}
          </DialogDescription>
        </DialogHeader>
        <form
          noValidate
          className='space-y-3'
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <fieldset disabled={busy} className='space-y-3'>
            <form.AppField
              name='name'
              children={(field) => (
                <field.TextField label='Group country name' required placeholder='Country name' />
              )}
            />
            {country && (
              <form.AppField
                name='status'
                children={(field) => (
                  <field.SelectField
                    label='Status'
                    required
                    options={[
                      { value: 'true', label: 'Active' },
                      { value: 'false', label: 'Inactive' }
                    ]}
                  />
                )}
              />
            )}
          </fieldset>
          <div className='flex justify-end gap-2'>
            <Button type='button' size='sm' variant='outline' disabled={busy} onClick={onClose}>
              Cancel
            </Button>
            <LoadingButton type='submit' size='sm' loading={busy}>
              {country ? 'Update group country' : 'Add group country'}
            </LoadingButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
