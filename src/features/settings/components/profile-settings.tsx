'use client';

import { useAdmin } from '@/features/auth/hooks/use-admin';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { PROFILE_TABS } from '../api/types';
import { PersonalInfoSettings } from './personal-info-settings';
import { PasswordSettings } from './password-settings';
import { SessionsSettings } from './sessions-settings';
import { OtpSettingsPanel } from './otp-settings';

export function ProfileSettings() {
  const { profile, profileQuery } = useAdmin();
  const [tab] = useQueryState(
    'tabs',
    parseAsStringLiteral([...PROFILE_TABS]).withDefault('personal-info')
  );
  if (profileQuery.isPending)
    return (
      <div className='flex items-center gap-2 py-8' role='status'>
        <Spinner />
        Loading profile...
      </div>
    );
  if (!profile || profileQuery.isError)
    return (
      <div role='alert' className='space-y-3'>
        <p className='text-muted-foreground text-sm'>Unable to load profile.</p>
        <Button variant='outline' size='sm' onClick={() => void profileQuery.refetch()}>
          Retry
        </Button>
      </div>
    );
  if (
    !profile.permissions?.permissions.some(
      (permission) => permission.permission_name === 'Dashboard' && permission.read === 1
    )
  ) {
    return (
      <p role='alert' className='text-destructive text-sm'>
        You do not have permission to access these settings.
      </p>
    );
  }

  switch (tab) {
    case 'change-password':
      return <PasswordSettings />;
    case 'sessions':
      return <SessionsSettings email={profile.email} />;
    case 'agency-otp':
      return <OtpSettingsPanel email={profile.email} />;
    default:
      return <PersonalInfoSettings key={profile.id} profile={profile} />;
  }
}
