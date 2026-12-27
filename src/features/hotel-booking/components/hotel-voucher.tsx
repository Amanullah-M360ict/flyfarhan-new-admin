'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { toast } from 'sonner';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import {
  Table,
  TableHeader,
  TableHead,
  TableBody,
  TableRow,
  TableCell
} from '@/components/ui/table';
import { hotelQueries } from '../api/queries';
import { useHotelAccess } from '../hooks/use-hotel-access';
import { hotelDate, hotelMoney, hotelNights, travelerType } from '../utils';
import { HotelInfo, HotelStatus } from './hotel-info';
export function HotelVoucher({ id }: { id: number }) {
  const { profileQuery, canRead } = useHotelAccess();
  const [downloading, setDownloading] = useState(false);
  const [issuedAt] = useState(() => new Date().toISOString());
  const query = useQuery({ ...hotelQueries.detail(id), enabled: canRead });
  if (profileQuery.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  if (profileQuery.isError)
    return (
      <PageContainer>
        <Button onClick={() => void profileQuery.refetch()}>Retry permissions</Button>
      </PageContainer>
    );
  if (!canRead) return <PageContainer access={false}>{null}</PageContainer>;
  if (query.isPending) return <PageContainer isLoading>{null}</PageContainer>;
  const data = query.data?.data;
  if (query.isError || !data)
    return (
      <PageContainer pageTitle='Hotel voucher'>
        <p className='mb-2 text-destructive'>{query.error?.message || 'Booking not found'}</p>
        <Button onClick={() => void query.refetch()}>Retry</Button>
      </PageContainer>
    );
  async function download() {
    if (downloading || !data) return;
    setDownloading(true);
    try {
      const { createHotelVoucher } = await import('./voucher-pdf');
      const blob = await createHotelVoucher(data);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download =
        'voucher-' + (data.booking_ref || id).toString().replace(/[<>:"/\\|?*]/g, '_') + '.pdf';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to download voucher');
    } finally {
      setDownloading(false);
    }
  }
  return (
    <PageContainer
      pageTitle='Hotel accommodation voucher'
      pageHeaderAction={
        <>
          <Link
            href={'/dashboard/hotel-booking/' + id}
            className='inline-flex h-6 items-center rounded-md border px-2 text-xs hover:bg-accent'
          >
            Back to booking
          </Link>
          <LoadingButton size='xs' loading={downloading} onClick={() => void download()}>
            Download PDF
          </LoadingButton>
        </>
      }
    >
      <article className='mx-auto w-full max-w-[900px] space-y-3'>
        <header className='rounded-lg border bg-primary/5 p-3'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <h2 className='font-semibold'>{data.hotel_name}</h2>
            <HotelStatus status={data.status} />
          </div>
          <p className='mt-1 text-xs text-muted-foreground'>
            Reference {data.booking_ref} | Issued {hotelDate(issuedAt)}
          </p>
          <p className='mt-1 text-xs'>{data.hotel_data?.contact_details?.address}</p>
          <p className='mt-1 text-xs text-muted-foreground'>
            {data.hotel_data?.contact_details?.phone} | {data.hotel_data?.contact_details?.email}
          </p>
        </header>
        <HotelInfo
          title='Booking details'
          values={{
            'Check-in': hotelDate(data.checkin_date),
            'Check-out': hotelDate(data.checkout_date),
            Nights: hotelNights(data.checkin_date, data.checkout_date),
            Supplier: data.supplier,
            Agency: data.agency_name,
            'Booking agent': data.created_by_name,
            Confirmation: data.confirmation_no
          }}
        />
        <section className='overflow-hidden rounded-lg border bg-card'>
          <h2 className='border-b bg-muted/50 px-3 py-2 text-xs font-semibold'>Room information</h2>
          <Table>
            <TableHeader>
              <TableRow>
                {['Room', 'Description', 'Rooms', 'Adults', 'Children'].map((label) => (
                  <TableHead key={label} className='h-8 text-xs'>
                    {label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.rooms?.map((room, index) => (
                <TableRow key={index}>
                  <TableCell className='py-2 text-xs'>{room.room_type}</TableCell>
                  <TableCell className='max-w-64 py-2 text-xs whitespace-normal'>
                    {room.description}
                  </TableCell>
                  <TableCell className='py-2 text-xs'>{room.no_of_rooms}</TableCell>
                  <TableCell className='py-2 text-xs'>{room.no_of_adults}</TableCell>
                  <TableCell className='py-2 text-xs'>{room.no_of_children}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
        <HotelInfo
          title='Booking holder'
          values={{
            Name: [data.holder?.title, data.holder?.name, data.holder?.surname]
              .filter(Boolean)
              .join(' '),
            Email: data.holder?.email,
            Phone: data.holder?.phone_number,
            Nationality: data.holder?.client_nationality
          }}
        />
        <section className='overflow-hidden rounded-lg border bg-card'>
          <h2 className='border-b bg-muted/50 px-3 py-2 text-xs font-semibold'>Guests</h2>
          <div className='divide-y'>
            {data.travelers?.map((guest) => (
              <div
                key={guest.id}
                className='flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs'
              >
                <span>{[guest.title, guest.name, guest.surname].filter(Boolean).join(' ')}</span>
                <span className='text-muted-foreground'>
                  {travelerType(guest.type)} | Room {guest.room}
                </span>
              </div>
            ))}
          </div>
        </section>
        <div className='grid items-start gap-3 md:grid-cols-2'>
          <HotelInfo
            title='Price summary'
            values={{
              'Room price': hotelMoney(data.sell_price?.price),
              Tax: hotelMoney(data.sell_price?.tax),
              Discount: hotelMoney(data.sell_price?.discount),
              'Total price': hotelMoney(data.sell_price?.total_price)
            }}
          />
          <HotelInfo
            title='Cancellation policy'
            values={{
              Refundable: data.refundable ? 'Yes' : 'No',
              'Free cancellation': data.free_cancellation ? 'Yes' : 'No',
              'Free cancellation until': hotelDate(data.free_cancellation_last_date, true),
              'No-show fee': hotelMoney(data.supplier_cancellation_data?.no_show_fee)
            }}
          />
        </div>
      </article>
    </PageContainer>
  );
}
