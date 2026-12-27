'use client';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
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
import { agencyKey, agencyRequest, invalidateAgencies } from '../api/service';
import type { IAgencyDetails, Lookup } from '../api/types';
import countries from '../data/countries.json';
type Mode = 'create' | 'edit' | 'user' | 'approve';
type FieldConfig = {
  name: string;
  label: string;
  type?: string;
  min?: number;
  max?: number;
  required?: boolean;
};
const booleanOptions = [
  { value: 'true', label: 'Enabled' },
  { value: 'false', label: 'Disabled' }
];
function CitySuggestions({ country }: { country: string }) {
  const query = useQuery({
    queryKey: ['agency-cities', country],
    enabled: !!country,
    staleTime: 3600000,
    queryFn: async ({ signal }) => {
      const response = await fetch('https://countriesnow.space/api/v0.1/countries/cities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country }),
        signal
      });
      if (!response.ok) throw new Error('Unable to load cities');
      const result = (await response.json()) as { data?: string[] };
      return result.data ?? [];
    }
  });
  return (
    <datalist id='agency-cities'>
      {query.data?.map((city) => (
        <option key={city} value={city}>
          {city}
        </option>
      ))}
    </datalist>
  );
}
export function AgencyForm({
  mode,
  data,
  agencyId,
  onClose
}: {
  mode: Mode;
  data?: IAgencyDetails;
  agencyId?: number;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const hasLookups = mode !== 'user';
  const commissions = useQuery({
    queryKey: [...agencyKey, 'commissions'],
    enabled: hasLookups,
    staleTime: 300000,
    queryFn: ({ signal }) => agencyRequest<Lookup[]>('/commissions', { signal })
  });
  const staff = useQuery({
    queryKey: [...agencyKey, 'staff'],
    enabled: mode === 'create' || mode === 'edit',
    staleTime: 300000,
    queryFn: ({ signal }) => agencyRequest<Lookup[]>('/staff', { signal })
  });
  const markups = useQuery({
    queryKey: [...agencyKey, 'markups'],
    enabled: mode === 'create' || mode === 'edit',
    staleTime: 300000,
    queryFn: ({ signal }) => agencyRequest<Lookup[]>('/markups?limit=50', { signal })
  });
  const fields: FieldConfig[] =
    mode === 'create'
      ? [
          { name: 'agency_name', label: 'Agency name', min: 3, max: 50, required: true },
          { name: 'agency_email', label: 'Agency email', type: 'email', required: true },
          { name: 'agency_phone', label: 'Agency phone', min: 10, max: 14, required: true },
          { name: 'user_name', label: 'User name', min: 3, max: 50, required: true },
          { name: 'user_email', label: 'User email', type: 'email', required: true },
          { name: 'user_phone', label: 'User phone', min: 10, max: 14, required: true },
          {
            name: 'user_password',
            label: 'User password',
            type: 'password',
            min: 8,
            max: 50,
            required: true
          }
        ]
      : mode === 'edit'
        ? [
            { name: 'agency_name', label: 'Agency name', min: 3, max: 50, required: true },
            { name: 'email', label: 'Email', type: 'email', required: true },
            { name: 'phone', label: 'Phone', min: 10, max: 14, required: true },
            { name: 'address', label: 'Address' }
          ]
        : mode === 'user'
          ? [
              { name: 'name', label: 'Full name', min: 2, required: true },
              { name: 'email', label: 'Email', type: 'email', required: true },
              { name: 'mobile_number', label: 'Mobile number', min: 10, required: true },
              { name: 'password', label: 'Password', type: 'password', min: 8, required: true }
            ]
          : [];
  const defaults: Record<string, string> = {};
  for (const f of fields)
    defaults[f.name] = mode === 'edit' ? String(data?.[f.name as keyof IAgencyDetails] ?? '') : '';
  if (hasLookups)
    defaults.commission_set_id = data?.commission_set_id ? String(data.commission_set_id) : '';
  if (mode === 'create' || mode === 'edit') {
    defaults.kam = data?.kam ? String(data.kam) : '';
    defaults.hotel_markup_set = data?.hotel_markup_set ? String(data.hotel_markup_set) : '';
  }
  if (mode === 'edit') {
    defaults.country = data?.country ?? '';
    defaults.city = data?.city ?? '';
    defaults.status = String(!!data?.status);
  }
  const permissionNames =
    mode === 'edit'
      ? [
          'partial_payment_permission',
          'book_permission',
          'group_fare_permission',
          'overdraft_permission'
        ]
      : mode === 'approve'
        ? ['group_fare_permission', 'overdraft_permission']
        : [];
  for (const key of permissionNames)
    defaults[key] = String(mode === 'edit' ? !!data?.[key as keyof IAgencyDetails] : false);
  const schema = z.record(z.string(), z.string()).superRefine((values, ctx) => {
    for (const f of fields) {
      const value = values[f.name] ?? '';
      if (f.required && !value.trim())
        ctx.addIssue({ code: 'custom', path: [f.name], message: f.label + ' is required' });
      else if (value && f.min && value.length < f.min)
        ctx.addIssue({
          code: 'custom',
          path: [f.name],
          message: `Use at least ${f.min} characters`
        });
      else if (value && f.max && value.length > f.max)
        ctx.addIssue({
          code: 'custom',
          path: [f.name],
          message: `Use at most ${f.max} characters`
        });
      else if (value && f.type === 'email' && !z.string().email().safeParse(value).success)
        ctx.addIssue({ code: 'custom', path: [f.name], message: 'Enter a valid email' });
    }
    for (const key of hasLookups
      ? ['commission_set_id', ...(mode === 'approve' ? [] : ['kam'])]
      : [])
      if (!Number(values[key]))
        ctx.addIssue({ code: 'custom', path: [key], message: 'Select an option' });
  });
  const mutation = useMutation({
    mutationFn: async (value: Record<string, string>) => {
      const body = new FormData();
      for (const [key, v] of Object.entries(value))
        if (v !== '' || ['address', 'city', 'country'].includes(key)) body.append(key, v);
      for (const [key, file] of Object.entries(files)) if (file) body.append(key, file);
      if (mode === 'edit' && !value.hotel_markup_set) body.set('hotel_markup_set', '0');
      if (mode === 'user') body.set('agency_id', String(agencyId));
      if (mode === 'approve') {
        body.set('reputation', 'OKAY');
        body.set('status', 'true');
        body.set('is_registration_request', 'false');
      }
      return agencyRequest(
        mode === 'user' ? '/user' : mode === 'edit' || mode === 'approve' ? '/' + data!.id : '',
        { method: mode === 'edit' || mode === 'approve' ? 'PATCH' : 'POST', body }
      );
    },
    onSuccess: async (result) => {
      toast.success(result.message || 'Agency saved');
      onClose();
      await invalidateAgencies(client);
    },
    onError: (error) => toast.error(error.message)
  });
  const form = useAppForm({
    defaultValues: defaults,
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      if (!mutation.isPending) await mutation.mutateAsync(value).catch(() => {});
    }
  });
  const title = {
    create: 'Create agency',
    edit: 'Edit agency',
    user: 'Create agency user',
    approve: 'Approve agency registration'
  }[mode];
  const lookupError =
    (hasLookups && commissions.isError) ||
    ((mode === 'create' || mode === 'edit') && (staff.isError || markups.isError));
  const lookupPending =
    (hasLookups && commissions.isPending) ||
    ((mode === 'create' || mode === 'edit') && (staff.isPending || markups.isPending));
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-[760px]'>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {data?.agency_name || 'Enter the agency and user information.'}
          </DialogDescription>
        </DialogHeader>
        <form
          className='space-y-4'
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <fieldset className='grid grid-cols-1 gap-3 sm:grid-cols-2' disabled={mutation.isPending}>
            {fields.map((f) => (
              <form.AppField
                key={f.name}
                name={f.name}
                children={(field) => (
                  <field.TextField
                    label={f.label}
                    type={f.type || 'text'}
                    required={f.required}
                    minLength={f.min}
                    maxLength={f.max}
                    autoComplete={f.type === 'password' ? 'new-password' : undefined}
                  />
                )}
              />
            ))}
            {hasLookups && (
              <form.AppField
                name='commission_set_id'
                children={(field) => (
                  <field.ComboboxField
                    label='Commission set'
                    required
                    options={(commissions.data?.data ?? []).map((x) => ({
                      value: String(x.id),
                      label: x.name || String(x.id)
                    }))}
                  />
                )}
              />
            )}
            {(mode === 'create' || mode === 'edit') && (
              <>
                <form.AppField
                  name='kam'
                  children={(field) => (
                    <field.ComboboxField
                      label='Key account manager'
                      required
                      options={(staff.data?.data ?? []).map((x) => ({
                        value: String(x.id),
                        label: x.username || x.name || String(x.id)
                      }))}
                    />
                  )}
                />
                <form.AppField
                  name='hotel_markup_set'
                  children={(field) => (
                    <field.ComboboxField
                      label='Hotel markup set'
                      options={[
                        { value: '', label: 'No markup set' },
                        ...(markups.data?.data ?? []).map((x) => ({
                          value: String(x.id),
                          label: x.name || String(x.id)
                        }))
                      ]}
                    />
                  )}
                />
              </>
            )}
            {mode === 'edit' && (
              <>
                <form.AppField
                  name='country'
                  children={(field) => (
                    <field.ComboboxField
                      label='Country'
                      options={countries.map((c) => ({ value: c.name, label: c.name }))}
                    />
                  )}
                />
                <form.AppField
                  name='city'
                  children={(field) => <field.TextField label='City' list='agency-cities' />}
                />
                <form.Subscribe
                  selector={(state) => state.values.country}
                  children={(country) => <CitySuggestions country={country} />}
                />
                <form.AppField
                  name='status'
                  children={(field) => (
                    <field.SelectField
                      label='Status'
                      options={[
                        { value: 'true', label: 'Active' },
                        { value: 'false', label: 'Inactive' }
                      ]}
                    />
                  )}
                />
              </>
            )}
            {permissionNames.map((key) => (
              <form.AppField
                key={key}
                name={key}
                children={(field) => (
                  <field.SelectField label={key.replaceAll('_', ' ')} options={booleanOptions} />
                )}
              />
            ))}
            {(mode === 'create' || mode === 'edit') && (
              <div className='space-y-2'>
                <Label htmlFor='agency-logo'>Agency logo</Label>
                <Input
                  id='agency-logo'
                  type='file'
                  accept='image/*'
                  onChange={(e) => setFiles({ ...files, agency_logo: e.target.files?.[0] ?? null })}
                />
              </div>
            )}
            {(mode === 'create' || mode === 'user') && (
              <div className='space-y-2'>
                <Label htmlFor='user-photo'>User photo</Label>
                <Input
                  id='user-photo'
                  type='file'
                  accept='image/*'
                  onChange={(e) =>
                    setFiles({
                      ...files,
                      [mode === 'create' ? 'user_photo' : 'photo']: e.target.files?.[0] ?? null
                    })
                  }
                />
              </div>
            )}
          </fieldset>
          {lookupPending && (
            <p className='text-sm text-muted-foreground'>
              Loading commission, staff and markup options...
            </p>
          )}
          {lookupError && (
            <p className='text-sm text-destructive'>
              Unable to load form options.{' '}
              <Button
                type='button'
                size='sm'
                variant='outline'
                onClick={() => {
                  void commissions.refetch();
                  if (mode !== 'approve') {
                    void staff.refetch();
                    void markups.refetch();
                  }
                }}
              >
                Retry
              </Button>
            </p>
          )}
          <div className='flex justify-end gap-2'>
            <Button type='button' variant='outline' disabled={mutation.isPending} onClick={onClose}>
              Cancel
            </Button>
            <LoadingButton
              type='submit'
              loading={mutation.isPending}
              disabled={lookupPending || lookupError}
            >
              Save
            </LoadingButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
