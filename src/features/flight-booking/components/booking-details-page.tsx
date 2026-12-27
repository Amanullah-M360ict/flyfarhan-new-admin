/* oxlint-disable shadcn/no-raw-colors -- Original flight booking document palette. */
'use client';

import { useQuery } from '@tanstack/react-query';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { bookingKey, b2bFlightBookingDetails, GetFlightAPIList } from '../api/service';
import BookingDetails from './details/B2BFlightBookingDetails';
import ViewTicketHeader from './details/elements/ViewTicketHeader';
import FlightTracking from './details/elements/FlightTracking';

export function BookingDetailsPage({ id }: { id: string }) {
  const { profile, profileQuery } = useAdmin();
  const { resolvedTheme } = useTheme();
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Flight Booking'
  );
  const query = useQuery({
    queryKey: [...bookingKey, 'detail', id],
    queryFn: ({ signal }) => b2bFlightBookingDetails(id, signal),
    enabled: permission?.read === 1
  });
  const providers = useQuery({
    queryKey: [...bookingKey, 'providers'],
    queryFn: ({ signal }) => GetFlightAPIList(signal),
    enabled: permission?.read === 1,
    staleTime: 300_000
  });
  if (profileQuery.isPending) return <p>Loading permissions…</p>;
  if (permission?.read !== 1)
    return <p className='text-destructive'>You do not have permission to view this booking.</p>;
  if (query.isPending) return <p className='text-muted-foreground'>Loading booking details…</p>;
  if (query.isError || !query.data?.data)
    return (
      <div className='space-y-3'>
        <p className='text-destructive'>{query.error?.message || 'Booking unavailable'}</p>
        <Button onClick={() => void query.refetch()}>Retry</Button>{' '}
        <Link href='/dashboard/flight-booking'>Back to bookings</Link>
      </div>
    );
  const raw = query.data.data;
  const data = {
    ...raw,
    segment: raw.segment ?? [],
    traveler: raw.traveler ?? [],
    trackings: raw.trackings ?? [],
    invoices: raw.invoices ?? [],
    ssr: raw.ssr ?? []
  };
  return (
    <div className='min-w-0'>
      <ViewTicketHeader
        status={data.booking_status}
        data={data}
        id={id}
        flightAPI={providers.data?.data ?? []}
        canEdit={permission.write === 1}
        canDelete={permission.delete === 1}
      />
      <div className='grid grid-cols-1 gap-2 xl:grid-cols-6'>
        <div className='min-w-0 xl:col-span-4 bg-muted/30'>
          <BookingDetails data={data} canEdit={permission.write === 1} />
        </div>
        <div className='min-w-0 space-y-2 xl:col-span-2'>
          <FlightTracking trackings={data.trackings} agency_info={data.agency_info} />
          {!!data.dynamic_fare_rules?.trim() && (
            <section className='rounded-lg border bg-white p-4 text-gray-700 dark:bg-card dark:text-card-foreground'>
              <h3 className='mb-3 text-sm font-medium'>Fare Rules</h3>
              <iframe
                title='Booking fare rules'
                sandbox=''
                referrerPolicy='no-referrer'
                className='h-80 w-full border-0'
                srcDoc={
                  "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\"><style>body{margin:0;font:12px Arial,sans-serif;color:#374151;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse}td,th{border:1px solid #e5e7eb;padding:4px 6px}" +
                  (resolvedTheme === 'dark'
                    ? 'html{color-scheme:dark}body{color:CanvasText!important;background:transparent!important}body *{color:inherit!important;background-color:transparent!important}td,th{border-color:GrayText!important}'
                    : '') +
                  '</style></head><body>' +
                  data.dynamic_fare_rules +
                  '</body></html>'
                }
              />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
