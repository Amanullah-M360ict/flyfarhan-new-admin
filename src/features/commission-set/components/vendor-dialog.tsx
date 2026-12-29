'use client';
import { useState } from 'react';
import { useAppForm } from '@/lib/form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { useSaveCommission } from '../hooks/use-save-commission';
import type { Vendor } from '../api/types';
export function VendorDialog({ vendor, onClose }: { vendor?: Vendor; onClose: () => void }) {
  const mutation = useSaveCommission(),
    [logo, setLogo] = useState<File | null>(null);
  const form = useAppForm({
    defaultValues: { name: vendor?.api ?? '', vendor_code: vendor?.vendor_code ?? '' },
    onSubmit: async ({ value }) => {
      if (
        vendor &&
        value.vendor_code.trim().toUpperCase() === (vendor.vendor_code ?? '').trim().toUpperCase()
      ) {
        onClose();
        return;
      }
      const body = new FormData();
      body.set('name', value.name.trim());
      if (value.vendor_code.trim()) body.set('vendor_code', value.vendor_code.trim().toUpperCase());
      if (logo) body.set('logo', logo);
      if (
        await mutation.save({
          path: vendor ? 'vendors/' + vendor.id : 'vendors',
          method: vendor ? 'PATCH' : 'POST',
          body: vendor ? { vendor_code: value.vendor_code.trim().toUpperCase() } : body,
          invalidate: [
            ['commission-set', 'vendors'],
            ['b2b-flight-booking', 'providers']
          ]
        })
      )
        onClose();
    }
  });
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>{vendor ? 'Edit vendor code' : 'Add vendor'}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
          className='space-y-3'
        >
          <fieldset disabled={mutation.isPending} className='space-y-3'>
            {!vendor && (
              <div className="[&_label]:after:text-destructive [&_label]:after:content-['*']">
                <form.AppField
                  name='name'
                  validators={{
                    onSubmit: ({ value }) =>
                      !value.trim() ? { message: 'Vendor name is required' } : undefined
                  }}
                  children={(field) => <field.TextField label='Vendor name' />}
                />
              </div>
            )}
            <form.AppField
              name='vendor_code'
              validators={{
                onSubmit: ({ value }) =>
                  vendor && !value.trim() ? { message: 'Vendor code is required' } : undefined
              }}
              children={(field) => <field.TextField label='Vendor code' />}
            />
            {!vendor && (
              <label className='block space-y-1 text-xs'>
                <span>Logo (optional)</span>
                <input
                  type='file'
                  accept='image/*'
                  className='block w-full rounded border p-2'
                  onChange={(e) => setLogo(e.target.files?.[0] ?? null)}
                />
              </label>
            )}
          </fieldset>
          <div className='flex justify-end gap-2'>
            <Button type='button' variant='outline' disabled={mutation.isPending} onClick={onClose}>
              Cancel
            </Button>
            <LoadingButton type='submit' loading={mutation.isPending}>
              Save
            </LoadingButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
