'use client';

import { useQuery } from '@tanstack/react-query';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import {
  bookingKey,
  GetFlightAPIList,
  GetAgencyList,
  GetFailedB2BFlightBooking
} from '../api/service';
import ManualBookingForm from './manual-booking-form';
import { Button } from '@/components/ui/button';

export function ManualBookingPage({
  failedAttemptId,
  providerVerified
}: {
  failedAttemptId?: string;
  providerVerified: boolean;
}) {
  const { profile, profileQuery } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Flight Booking'
  );
  const allowed = permission?.read === 1 && permission?.write === 1;
  const id = Number(failedAttemptId);
  const validId = Number.isInteger(id) && id > 0;
  const providers = useQuery({
    queryKey: [...bookingKey, 'providers'],
    queryFn: ({ signal }) => GetFlightAPIList(signal),
    enabled: allowed,
    staleTime: 300_000
  });
  const agencies = useQuery({
    queryKey: [...bookingKey, 'agencies'],
    queryFn: ({ signal }) => GetAgencyList({}, signal),
    enabled: allowed,
    staleTime: 60_000
  });
  const attempt = useQuery({
    queryKey: [...bookingKey, 'failed', id],
    queryFn: ({ signal }) => GetFailedB2BFlightBooking(id, signal),
    enabled: allowed && validId
  });
  if (profileQuery.isPending) return <p>Loading permissions…</p>;
  if (!allowed)
    return <p className='text-destructive'>You do not have permission to create bookings.</p>;
  if (providers.isPending || agencies.isPending || (validId && attempt.isPending))
    return <p>Loading booking form…</p>;
  if (providers.isError || agencies.isError)
    return (
      <div className='space-y-2'>
        <p className='text-destructive'>{providers.error?.message || agencies.error?.message}</p>
        <Button
          onClick={() => {
            void providers.refetch();
            void agencies.refetch();
          }}
        >
          Retry
        </Button>
      </div>
    );
  const data = attempt.data?.data;
  const error =
    failedAttemptId === undefined
      ? undefined
      : !validId
        ? 'Invalid failed attempt ID.'
        : attempt.isError
          ? attempt.error.message
          : !data
            ? 'Failed attempt unavailable.'
            : data.manual_booking_id
              ? 'This attempt is already linked to a manual booking.'
              : new Date(data.expires_at).getTime() <= (attempt.dataUpdatedAt || 0)
                ? 'This failed attempt has expired.'
                : data.outcome_confirmed === false && !providerVerified
                  ? 'Verify with the provider that no booking was created before opening manual recovery.'
                  : undefined;
  return (
    <ManualBookingForm
      flightAPIList={providers.data?.data ?? []}
      initialAgencies={agencies.data?.data ?? []}
      initialPrefill={data?.manual_booking_prefill}
      failedAttemptError={error}
    />
  );
}
