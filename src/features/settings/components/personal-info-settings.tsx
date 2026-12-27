'use client';

import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { isSessionExpired } from '@/lib/auth/session-expiry';
import * as z from 'zod';
import { Icons } from '@/components/icons';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FieldGroup } from '@/components/ui/field';
import { useAppForm } from '@/lib/form';
import { adminProfileQuery } from '@/features/auth/api/queries';
import type { AdminProfile } from '@/features/auth/api/types';
import { adminPhotoUrl } from '@/features/auth/utils/profile-photo';
import { personalInfoSchema, MAX_PROFILE_PHOTO_BYTES, PROFILE_PHOTO_TYPES } from '../api/types';
import { savePersonalInfo } from '../api/service';
import { SettingsFormActions } from './settings-form-actions';
import { SettingsSection } from './settings-section';

const schema = personalInfoSchema.extend({
  photo: z.file().max(MAX_PROFILE_PHOTO_BYTES).mime(PROFILE_PHOTO_TYPES).optional()
});

interface ProfileFormValues {
  first_name: string;
  last_name: string;
  photo?: File;
}

export function PersonalInfoSettings({ profile }: { profile: AdminProfile }) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const defaults: ProfileFormValues = {
    first_name: profile.first_name || '',
    last_name: profile.last_name || '',
    photo: undefined
  };
  const form = useAppForm({
    defaultValues: defaults,
    validators: { onSubmit: schema },
    onSubmit: async ({ value, formApi }) => {
      try {
        const body = new FormData();
        body.append('first_name', value.first_name.trim());
        body.append('last_name', value.last_name.trim());
        if (value.photo) body.append('photo', value.photo);
        const result = await savePersonalInfo(body);
        const updated = {
          first_name: result.data?.first_name ?? value.first_name.trim(),
          last_name: result.data?.last_name ?? value.last_name.trim()
        };
        const key = adminProfileQuery(session?.user?.email || profile.email).queryKey;
        await queryClient.cancelQueries({ queryKey: key, exact: true });
        queryClient.setQueryData<AdminProfile>(key, (current) =>
          current
            ? {
                ...current,
                ...updated,
                photo: result.data?.photo || current.photo
              }
            : current
        );
        if (value.photo && !result.data?.photo) {
          await queryClient.invalidateQueries({ queryKey: key, exact: true });
        }
        formApi.reset({ ...updated, photo: undefined });
        toast.success(result.message || 'Personal information updated');
      } catch (error) {
        if (isSessionExpired(error)) return;
        toast.error(
          error instanceof Error ? error.message : 'Unable to update personal information'
        );
      }
    }
  });
  const name =
    [profile.first_name, profile.last_name].filter(Boolean).join(' ') || profile.username;
  const role =
    typeof profile.role === 'string' && profile.role
      ? profile.role
      : profile.permissions?.role_name;
  const active = profile.status === true || Number(profile.status) === 1;

  return (
    <SettingsSection
      title='Personal information'
      description='Update your personal details and profile picture.'
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.AppField
            name='photo'
            children={(field) => (
              <AvatarPicker
                name={name}
                existing={adminPhotoUrl(profile.photo)}
                file={field.state.value}
                onChange={field.handleChange}
              />
            )}
          />
          <div className='grid gap-4 sm:grid-cols-2'>
            <form.AppField
              name='first_name'
              children={(field) => (
                <field.TextField label='First name' required autoComplete='given-name' />
              )}
            />
            <form.AppField
              name='last_name'
              children={(field) => (
                <field.TextField label='Last name' required autoComplete='family-name' />
              )}
            />
          </div>
          <div className='space-y-3 rounded-xl border p-4'>
            <h4 className='text-sm font-medium'>Additional information</h4>
            <dl className='grid gap-3 text-sm sm:grid-cols-2'>
              <div>
                <dt className='text-muted-foreground text-xs'>Username</dt>
                <dd className='break-all'>{profile.username || 'Unavailable'}</dd>
              </div>
              <div>
                <dt className='text-muted-foreground text-xs'>Email</dt>
                <dd className='break-all'>{profile.email || 'Unavailable'}</dd>
              </div>
              <div>
                <dt className='text-muted-foreground text-xs'>Mobile number</dt>
                <dd>{profile.phone_number || 'Unavailable'}</dd>
              </div>
              <div>
                <dt className='text-muted-foreground text-xs'>Role</dt>
                <dd>{role || 'Unavailable'}</dd>
              </div>
              <div>
                <dt className='text-muted-foreground text-xs'>Gender</dt>
                <dd className='capitalize'>{profile.gender || 'Unavailable'}</dd>
              </div>
              <div>
                <dt className='text-muted-foreground text-xs'>Status</dt>
                <dd>
                  <Badge variant={active ? 'secondary' : 'destructive'}>
                    {active ? 'Active' : 'Inactive'}
                  </Badge>
                </dd>
              </div>
            </dl>
          </div>
          <form.AppForm>
            <SettingsFormActions label='Update personal info' />
          </form.AppForm>
        </FieldGroup>
      </form>
    </SettingsSection>
  );
}

function AvatarPicker({
  name,
  existing,
  file,
  onChange
}: {
  name: string;
  existing?: string;
  file?: File;
  onChange: (file: File | undefined) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);
  useEffect(() => {
    if (preview && preview.file !== file) URL.revokeObjectURL(preview.url);
  }, [file, preview]);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview.url);
    },
    [preview]
  );
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || '?';

  return (
    <div className='flex items-center gap-4'>
      <Avatar className='size-16'>
        <AvatarImage
          src={(preview?.file === file ? preview?.url : undefined) || existing || ''}
          alt={name}
        />
        <AvatarFallback className='text-lg'>{initials}</AvatarFallback>
      </Avatar>
      <div className='space-y-2'>
        <div className='flex flex-wrap gap-2'>
          <Button type='button' variant='outline' size='sm' onClick={() => input.current?.click()}>
            <Icons.upload />
            Change profile picture
          </Button>
          {file && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => {
                setPreview(null);
                onChange(undefined);
              }}
            >
              Remove selection
            </Button>
          )}
        </div>
        <p className='text-muted-foreground text-xs'>JPG, PNG, WebP or GIF, up to 2 MB.</p>
      </div>
      <input
        ref={input}
        type='file'
        accept={PROFILE_PHOTO_TYPES.join(',')}
        aria-label='Change profile picture'
        className='sr-only'
        tabIndex={-1}
        onChange={(event) => {
          const selected = event.target.files?.[0];
          event.target.value = '';
          if (!selected) return;
          if (
            !PROFILE_PHOTO_TYPES.includes(selected.type) ||
            selected.size > MAX_PROFILE_PHOTO_BYTES ||
            selected.size === 0
          ) {
            toast.error('Choose a JPG, PNG, WebP or GIF image up to 2 MB.');
            return;
          }
          setPreview({ file: selected, url: URL.createObjectURL(selected) });
          onChange(selected);
        }}
      />
    </div>
  );
}
