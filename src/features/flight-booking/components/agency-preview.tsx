'use client';

import { useQuery } from '@tanstack/react-query';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { bookingKey, bookingRequest, b2bFlightBookingDetails } from '../api/service';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import Link from 'next/link';

type AgencyDetails = {
  id: number;
  agency_name: string;
  email: string;
  phone: string;
  address: string;
  status: boolean;
  reputation: string;
  balance?: string;
  commission_set_name?: string;
};
export function AgencyPreview({ agencyId, bookingId }: { agencyId?: string; bookingId?: string }) {
  const { profile, profileQuery } = useAdmin();
  const allowed =
    profile?.permissions.permissions.find((p) => p.permission_name === 'B2B - Flight Booking')
      ?.read === 1;
  const booking = useQuery({
    queryKey: [...bookingKey, 'detail', bookingId],
    queryFn: ({ signal }) => b2bFlightBookingDetails(bookingId!, signal),
    enabled: allowed && !!bookingId
  });
  const id =
    agencyId || String(booking.data?.data?.agency_info?.id || booking.data?.data?.agency_id || '');
  const query = useQuery({
    queryKey: [...bookingKey, 'agency', id],
    queryFn: ({ signal }) => bookingRequest<AgencyDetails>('/agencies/' + id, { signal }),
    enabled: allowed && /^\d+$/.test(id)
  });
  if (
    profileQuery.isPending ||
    (allowed && !!bookingId && booking.isPending) ||
    (allowed && !!id && query.isPending)
  )
    return <p>Loading agency…</p>;
  if (!allowed)
    return <p className='text-destructive'>You do not have permission to view bookings.</p>;
  const agency = query.data?.data;
  const bookingAgency = booking.data?.data?.agency_info;
  if (!agency && !bookingAgency)
    return (
      <div className='space-y-2'>
        <p className='text-destructive'>
          {booking.error?.message || query.error?.message || 'Agency unavailable'}
        </p>
        <Button
          onClick={() => {
            if (id) void query.refetch();
            else if (bookingId) void booking.refetch();
          }}
        >
          Retry
        </Button>
      </div>
    );
  const fields = [
    ['Agency ID', agency?.id || bookingAgency?.id],
    ['Name', agency?.agency_name || bookingAgency?.name],
    ['Email', agency?.email || bookingAgency?.email],
    ['Phone', agency?.phone || bookingAgency?.phone],
    ['Address', agency?.address || bookingAgency?.address],
    ['Status', agency ? (agency.status ? 'Active' : 'Inactive') : undefined],
    ['Reputation', agency?.reputation],
    ['Commission set', agency?.commission_set_name],
    ['Balance', agency?.balance]
  ];
  return (
    <div className='space-y-3'>
      <Link
        href={bookingId ? '/dashboard/flight-booking/' + bookingId : '/dashboard/flight-booking'}
        className='text-primary hover:underline text-sm'
      >
        Back to bookings
      </Link>
      <Card size='sm'>
        <CardHeader>
          <CardTitle>Agency information</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className='grid gap-3 sm:grid-cols-2'>
            {fields
              .filter(([, value]) => value !== undefined && value !== null)
              .map(([label, value]) => (
                <div key={label}>
                  <dt className='text-xs text-muted-foreground'>{label}</dt>
                  <dd className='font-medium'>{value}</dd>
                </div>
              ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
