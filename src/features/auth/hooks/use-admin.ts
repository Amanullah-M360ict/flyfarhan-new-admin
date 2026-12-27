'use client';

import { useSession } from 'next-auth/react';
import { useQuery } from '@tanstack/react-query';
import { adminProfileQuery } from '../api/queries';
import { adminPhotoUrl } from '../utils/profile-photo';

export function useAdmin() {
  const { data: session, status } = useSession();
  const profileQuery = useQuery({
    ...adminProfileQuery(session?.user?.email || ''),
    enabled: status === 'authenticated'
  });
  const profile = status === 'authenticated' ? profileQuery.data : undefined;
  const email = profile?.email || session?.user?.email;
  const name = profile
    ? [profile.first_name, profile.last_name].filter(Boolean).join(' ') || profile.username
    : session?.user?.name;
  return {
    profile,
    profileQuery,
    status,
    user: email
      ? {
          fullName: name,
          emailAddresses: [{ emailAddress: email }],
          imageUrl: adminPhotoUrl(profile?.photo) || session?.user?.image || undefined
        }
      : null
  };
}
