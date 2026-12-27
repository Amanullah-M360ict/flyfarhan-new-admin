'use client';
import Link from 'next/link';
import { useAdmin } from '@/features/auth/hooks/use-admin';
import { useQuery } from '@tanstack/react-query';
import PageContainer from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { GetFailedB2BFlightBooking } from '../../api/service';
import RecoveryAction from './recovery-action';

const formatDate = (date?: string | null) => {
  if (!date) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Dhaka'
  }).format(new Date(date));
};

const display = (value: unknown) =>
  value === null || value === undefined || value === '' ? '—' : String(value);

export default function FailedBookingDetailPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  const { profile, profileQuery } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Flight Booking'
  );
  const validId = Number.isInteger(id) && id > 0;
  const query = useQuery({
    queryKey: ['b2b-flight-booking', 'failed', id],
    queryFn: ({ signal }) => GetFailedB2BFlightBooking(id, signal),
    enabled: permission?.read === 1 && validId
  });
  if (profileQuery.isPending) return <p>Loading permissions…</p>;
  if (permission?.read !== 1)
    return <p className='text-destructive'>You do not have permission to view this booking.</p>;
  if (validId && query.isPending) return <p>Loading failed booking…</p>;
  const response = query.data ?? {
    success: false,
    message: validId ? query.error?.message : 'Invalid failed booking ID'
  };
  const attempt = response.data;

  if (!response.success || !attempt) {
    return (
      <PageContainer>
        <div className='space-y-4 pb-12'>
          <Heading
            title='Failed booking unavailable'
            description={response.message || 'This attempt may have expired or been deleted.'}
          />
          <Link
            className={cn(buttonVariants({ variant: 'outline' }))}
            href='/dashboard/flight-booking/failed'
          >
            Return to failed bookings
          </Link>
        </div>
      </PageContainer>
    );
  }

  const prefill = attempt.manual_booking_prefill;
  const expired =
    !attempt.manual_booking_id &&
    new Date(attempt.expires_at).getTime() <= (query.dataUpdatedAt || 0);

  return (
    <PageContainer>
      <div className='space-y-4 pb-12'>
        <div className='flex flex-wrap items-start justify-between gap-3'>
          <Heading
            title={`Failed booking #${attempt.id}`}
            description='Archived B2B provider booking attempt'
          />
          <Link
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
            href='/dashboard/flight-booking/failed'
          >
            Back to failed bookings
          </Link>
        </div>
        <Separator />

        <Card className='border-destructive/30'>
          <CardHeader className='pb-2'>
            <CardTitle className='text-base text-destructive'>Failure details</CardTitle>
          </CardHeader>
          <CardContent className='space-y-3 text-sm'>
            <p className='whitespace-pre-wrap font-medium'>{attempt.failure_reason}</p>
            {attempt.description && attempt.description !== attempt.failure_reason && (
              <div>
                <div className='text-xs text-muted-foreground'>Description</div>
                <p className='whitespace-pre-wrap'>{attempt.description}</p>
              </div>
            )}
            <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
              <Info label='Failure code' value={attempt.failure_code} />
              <Info label='Failed at' value={formatDate(attempt.failed_at)} />
              <Info label='Original booking time' value={formatDate(attempt.booking_created_at)} />
              <Info
                label='Outcome'
                value={
                  attempt.outcome_confirmed
                    ? 'Confirmed failure'
                    : 'Uncertain — provider verification required'
                }
              />
            </div>
          </CardContent>
        </Card>

        <div className='grid gap-4 lg:grid-cols-2'>
          <Card>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base'>Booking context</CardTitle>
            </CardHeader>
            <CardContent className='grid gap-3 text-sm sm:grid-cols-2'>
              <div>
                <div className='text-xs text-muted-foreground'>Agency ID</div>
                <Link
                  href={`/dashboard/flight-booking/agency/${attempt.agency_id}`}
                  className='font-medium text-primary hover:underline'
                >
                  {attempt.agency_id}
                </Link>
              </div>
              <Info label='Provider' value={attempt.api} />
              <Info label='Journey type' value={prefill?.journey_type} />
              <Info label='Refundable' value={prefill?.refundable ? 'Yes' : 'No'} />
              <Info label='Plating carrier' value={prefill?.plating_carrier} />
              <Info label='Expiry' value={formatDate(attempt.expires_at)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className='pb-2'>
              <CardTitle className='text-base'>Trace IDs</CardTitle>
            </CardHeader>
            <CardContent className='grid gap-3 text-sm sm:grid-cols-2'>
              <Info label='Original booking trace ID' value={attempt.original_booking_id} />
              <Info label='Request ID' value={attempt.request_id} />
              <div>
                <div className='text-xs text-muted-foreground'>Submitted search ID</div>
                <Link
                  href={{
                    pathname: '/dashboard/error-logs',
                    query: { adQ: attempt.search_id }
                  }}
                  className='break-words font-medium text-primary hover:underline'
                >
                  {display(attempt.search_id)}
                </Link>
              </div>
              <Info label='API search ID' value={attempt.api_search_id} />
              <Info label='Submitted flight ID' value={attempt.flight_id} />
              <Info label='Revalidated flight ID' value={attempt.revalidated_flight_id} />
              <Info label='API session ID' value={attempt.api_session_id} />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-base'>Saved itinerary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='overflow-x-auto rounded-md border'>
              <table className='w-full min-w-[850px] text-left text-xs'>
                <thead className='bg-muted/60'>
                  <tr>
                    <th className='p-3'>Flight</th>
                    <th className='p-3'>Route</th>
                    <th className='p-3'>Departure</th>
                    <th className='p-3'>Arrival</th>
                    <th className='p-3'>Class</th>
                    <th className='p-3'>Baggage</th>
                    <th className='p-3'>Segment key</th>
                  </tr>
                </thead>
                <tbody>
                  {(prefill?.flights || []).map((flight, index) => (
                    <tr key={`${flight.segment_key}-${index}`} className='border-t'>
                      <td className='p-3 font-medium'>
                        {display(flight.airline_code)} {display(flight.flight_number)}
                      </td>
                      <td className='p-3'>
                        {display(flight.origin)} → {display(flight.destination)}
                      </td>
                      <td className='p-3'>
                        {display(flight.departure_date)} {display(flight.departure_time)}
                      </td>
                      <td className='p-3'>
                        {display(flight.arrival_date)} {display(flight.arrival_time)}
                      </td>
                      <td className='p-3'>{display(flight.class)}</td>
                      <td className='p-3'>{display(flight.baggage)}</td>
                      <td className='p-3 font-mono'>{flight.segment_key}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-base'>Saved passengers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='overflow-x-auto rounded-md border'>
              <table className='w-full min-w-[750px] text-left text-xs'>
                <thead className='bg-muted/60'>
                  <tr>
                    <th className='p-3'>Passenger</th>
                    <th className='p-3'>Type</th>
                    <th className='p-3'>Date of birth</th>
                    <th className='p-3'>Gender</th>
                    <th className='p-3'>Passport</th>
                    <th className='p-3'>Contact</th>
                    <th className='p-3'>Key</th>
                  </tr>
                </thead>
                <tbody>
                  {(prefill?.travelers || []).map((traveler, index) => (
                    <tr key={`${traveler.key}-${index}`} className='border-t'>
                      <td className='p-3 font-medium'>
                        {display(traveler.reference)} {display(traveler.first_name)}{' '}
                        {display(traveler.last_name)}
                      </td>
                      <td className='p-3'>{display(traveler.type)}</td>
                      <td className='p-3'>{display(traveler.date_of_birth)}</td>
                      <td className='p-3'>{display(traveler.gender)}</td>
                      <td className='p-3'>{display(traveler.passport_number)}</td>
                      <td className='p-3'>
                        {display(traveler.phone || traveler.contact_number || traveler.email)}
                      </td>
                      <td className='p-3 font-mono'>{traveler.key}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-base'>Selected services</CardTitle>
          </CardHeader>
          <CardContent className='space-y-2 text-sm'>
            {(prefill?.ssr || []).map((service, index) => (
              <div
                key={`${service.passenger_key}-${service.segment_id}-${index}`}
                className='flex flex-wrap justify-between gap-2 rounded-md border p-3'
              >
                <span>
                  <strong>{service.code}</strong> · {service.desc || service.type}
                </span>
                <span>
                  Passenger {service.passenger_key} · Segment {service.segment_id} · BDT{' '}
                  {Number(service.price || 0).toLocaleString()}
                </span>
              </div>
            ))}
            {!prefill?.ssr?.length && (
              <p className='text-muted-foreground'>No selected services were saved.</p>
            )}
          </CardContent>
        </Card>

        {attempt.manual_booking_id ? (
          <div className='rounded-lg border border-chart-5/30 bg-chart-5/10 p-4 text-sm text-chart-5'>
            This attempt was recovered as manual booking{' '}
            <Link
              className='font-semibold underline'
              href={`/dashboard/flight-booking/${attempt.manual_booking_id}`}
            >
              #{attempt.manual_booking_id}
            </Link>
            . A second linked booking cannot be created.
          </div>
        ) : expired ? (
          <div className='rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive'>
            <Badge variant='destructive'>Expired — pending cleanup</Badge>
            <p className='mt-2'>
              Manual creation is disabled. The next cleanup run is scheduled for midnight
              Asia/Dhaka, but deletion time is not guaranteed.
            </p>
          </div>
        ) : (
          <RecoveryAction attemptId={attempt.id} outcomeConfirmed={attempt.outcome_confirmed} />
        )}

        <div className='space-y-2'>
          <h2 className='text-base font-semibold'>Historical snapshots</h2>
          <Snapshot title='Request snapshot' value={attempt.request_snapshot} />
          <Snapshot title='Itinerary snapshot' value={attempt.itinerary_snapshot} />
          <Snapshot title='Booking snapshot' value={attempt.booking_snapshot} />
        </div>
      </div>
    </PageContainer>
  );
}

function Info({ label, value }: { label: string; value: unknown }) {
  return (
    <div>
      <div className='text-xs text-muted-foreground'>{label}</div>
      <div className='break-words font-medium'>{display(value)}</div>
    </div>
  );
}

function Snapshot({ title, value }: { title: string; value: unknown }) {
  return (
    <details className='rounded-lg border bg-card'>
      <summary className='cursor-pointer p-3 text-sm font-medium'>{title}</summary>
      <pre className='max-h-[480px] overflow-auto border-t bg-muted/30 p-4 text-xs'>
        {JSON.stringify(value, null, 2)}
      </pre>
    </details>
  );
}
