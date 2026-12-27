'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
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
import { hotelDate, hotelMoney, hotelNights, hotelWebsite, travelerType } from '../utils';
import { HotelStatus, HotelInfo } from './hotel-info';
import { HotelGallery } from './hotel-gallery';
import { UpdateHotelStatus } from './update-hotel-status';
export function HotelDetails({ id }: { id: number }) {
  const { profileQuery, canRead, canWrite } = useHotelAccess();
  const [update, setUpdate] = useState(false);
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
      <PageContainer pageTitle='Hotel booking'>
        <p className='mb-2 text-destructive'>{query.error?.message || 'Booking not found'}</p>
        <Button size='sm' onClick={() => void query.refetch()}>
          Retry
        </Button>
        <Link className='ml-3 text-primary underline' href='/dashboard/hotel-booking'>
          Back to bookings
        </Link>
      </PageContainer>
    );
  const contact = data.hotel_data?.contact_details;
  const cancellation = data.supplier_cancellation_data;
  const facilities = (data.hotel_data?.facilities ?? '')
    .split(';')
    .map((value) => value.trim())
    .filter(Boolean);
  return (
    <PageContainer
      pageTitle={data.hotel_name || data.hotel_data?.name || 'Hotel booking'}
      pageDescription={
        data.booking_ref + ' | ' + (data.city_country_name || data.agency_name || '')
      }
      pageHeaderAction={
        <>
          <Link
            href='/dashboard/hotel-booking'
            className='inline-flex h-6 items-center rounded-md border px-2 text-xs hover:bg-accent'
          >
            Back
          </Link>
          <Button
            size='xs'
            variant='outline'
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            Refresh
          </Button>
          <Link
            href={'/dashboard/hotel-booking/booking-voucher?id=' + id}
            className='inline-flex h-6 items-center rounded-md bg-primary/10 px-2 text-xs font-medium text-primary hover:bg-primary/15'
          >
            Voucher / PDF
          </Link>
          {canWrite && (
            <Button size='xs' onClick={() => setUpdate(true)}>
              Update booking
            </Button>
          )}
        </>
      }
    >
      <div className='space-y-3'>
        <div className='flex flex-wrap items-center gap-2 rounded-lg border bg-primary/5 px-3 py-2'>
          <span className='text-xs font-medium'>
            #{data.id} / {data.booking_ref}
          </span>
          <HotelStatus status={data.status} />
          <Badge variant='outline' className='text-[10px]'>
            {data.refundable ? 'Refundable' : 'Non-refundable'}
          </Badge>
          <Badge variant='outline' className='text-[10px]'>
            {data.free_cancellation ? 'Free cancellation' : 'Cancellation fees apply'}
          </Badge>
          <span className='ml-auto text-[11px] text-muted-foreground'>
            Finalized {data.finalized ? 'Yes' : 'No'}
          </span>
        </div>
        <div className='grid grid-cols-2 gap-2 lg:grid-cols-4'>
          {[
            ['Check-in', hotelDate(data.checkin_date, true)],
            ['Check-out', hotelDate(data.checkout_date, true)],
            ['Nights', hotelNights(data.checkin_date, data.checkout_date) ?? '-'],
            ['Total sell price', hotelMoney(data.sell_price?.total_price)]
          ].map(([label, value]) => (
            <div key={String(label)} className='rounded-lg border bg-card px-3 py-2'>
              <p className='text-[11px] text-muted-foreground'>{label}</p>
              <p className='mt-0.5 text-sm font-semibold'>{value}</p>
            </div>
          ))}
        </div>
        <div className='grid items-start gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]'>
          <div className='min-w-0 space-y-3'>
            <HotelInfo
              title='Booking information'
              values={{
                Agency: (
                  <Link
                    href={'/dashboard/agency/' + data.agency_id}
                    className='text-primary hover:underline'
                  >
                    {data.agency_name || data.agency_id}
                  </Link>
                ),
                'Booked by': data.created_by_name,
                'Booked at': hotelDate(data.created_at, true),
                Supplier: data.supplier,
                Source: data.source_type,
                'Hotel code': data.hotel_code,
                'Confirmation number': data.confirmation_no,
                'Supplier reference': data.supplier_ref
              }}
            />
            <Tabs defaultValue='rooms' className='gap-2'>
              <div className='overflow-x-auto'>
                <TabsList aria-label='Hotel booking information' className='h-7 min-w-max'>
                  <TabsTrigger value='rooms' className='text-xs'>
                    Rooms & guests
                  </TabsTrigger>
                  <TabsTrigger value='hotel' className='text-xs'>
                    Hotel information
                  </TabsTrigger>
                  <TabsTrigger value='policy' className='text-xs'>
                    Cancellation & charges
                  </TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value='rooms' className='space-y-3'>
                <section className='overflow-hidden rounded-lg border bg-card'>
                  <h2 className='border-b bg-muted/50 px-3 py-2 text-xs font-semibold'>
                    Rooms ({data.rooms?.length ?? 0})
                  </h2>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {[
                          'Room type',
                          'Description',
                          'Rooms',
                          'Adults',
                          'Children',
                          'Reference'
                        ].map((label) => (
                          <TableHead key={label} className='h-8 text-xs'>
                            {label}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.rooms?.map((room, index) => (
                        <TableRow key={index} className='even:bg-muted/20'>
                          <TableCell className='py-2 text-xs font-medium'>
                            {room.room_type || '-'}
                          </TableCell>
                          <TableCell className='max-w-64 py-2 text-xs whitespace-normal'>
                            {room.description || '-'}
                          </TableCell>
                          <TableCell className='py-2 text-xs'>{room.no_of_rooms ?? '-'}</TableCell>
                          <TableCell className='py-2 text-xs'>{room.no_of_adults ?? '-'}</TableCell>
                          <TableCell className='py-2 text-xs'>
                            {room.no_of_children ?? '-'}
                          </TableCell>
                          <TableCell className='py-2 text-xs'>
                            {room.room_reference || '-'}
                          </TableCell>
                        </TableRow>
                      ))}
                      {!data.rooms?.length && (
                        <TableRow>
                          <TableCell
                            colSpan={6}
                            className='py-4 text-center text-xs text-muted-foreground'
                          >
                            No room information.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </section>
                <section className='overflow-hidden rounded-lg border bg-card'>
                  <h2 className='border-b bg-muted/50 px-3 py-2 text-xs font-semibold'>
                    Travelers ({data.travelers?.length ?? 0})
                  </h2>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {['Guest', 'Type', 'Room'].map((label) => (
                          <TableHead key={label} className='h-8 text-xs'>
                            {label}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.travelers?.map((traveler) => (
                        <TableRow key={traveler.id} className='even:bg-muted/20'>
                          <TableCell className='py-2 text-xs'>
                            {[traveler.title, traveler.name, traveler.surname]
                              .filter(Boolean)
                              .join(' ')}
                          </TableCell>
                          <TableCell className='py-2 text-xs'>
                            {travelerType(traveler.type)}
                          </TableCell>
                          <TableCell className='py-2 text-xs'>{traveler.room ?? '-'}</TableCell>
                        </TableRow>
                      ))}
                      {!data.travelers?.length && (
                        <TableRow>
                          <TableCell
                            colSpan={3}
                            className='py-4 text-center text-xs text-muted-foreground'
                          >
                            No guest information.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </section>
              </TabsContent>
              <TabsContent value='hotel' className='space-y-3'>
                <HotelGallery images={data.hotel_data?.images} name={data.hotel_name} />
                <HotelInfo
                  title='Hotel contact'
                  values={{
                    Name: data.hotel_data?.name,
                    Category: data.hotel_data?.category,
                    Address: contact?.address,
                    Phone: contact?.phone ? (
                      <a href={'tel:' + contact.phone}>{contact.phone}</a>
                    ) : (
                      '-'
                    ),
                    Email: contact?.email ? (
                      <a href={'mailto:' + contact.email} className='text-primary'>
                        {contact.email}
                      </a>
                    ) : (
                      '-'
                    ),
                    Fax: contact?.fax,
                    Country: contact?.country,
                    'City code': contact?.city_code,
                    Location: data.hotel_data?.geolocation
                      ? [
                          data.hotel_data.geolocation.latitude,
                          data.hotel_data.geolocation.longitude
                        ].join(', ')
                      : '-',
                    Website: (
                      <div className='space-y-1'>
                        {contact?.website_url?.split(',').map((value) => {
                          const url = hotelWebsite(value.trim());
                          return url ? (
                            <a
                              key={value}
                              href={url}
                              target='_blank'
                              rel='noreferrer'
                              className='block text-primary hover:underline'
                            >
                              {value.trim()}
                            </a>
                          ) : null;
                        })}
                      </div>
                    )
                  }}
                />
                <section className='space-y-2 rounded-lg border bg-card p-3'>
                  <h2 className='text-xs font-semibold'>Facilities</h2>
                  <div className='flex flex-wrap gap-1'>
                    {facilities.length ? (
                      facilities.map((value, index) => (
                        <Badge key={index} variant='secondary' className='text-[10px]'>
                          {value}
                        </Badge>
                      ))
                    ) : (
                      <p className='text-xs text-muted-foreground'>No facilities listed.</p>
                    )}
                  </div>
                </section>
              </TabsContent>
              <TabsContent value='policy' className='space-y-3'>
                <HotelInfo
                  title='Cancellation policy'
                  values={{
                    Refundable: data.refundable ? 'Yes' : 'No',
                    'Free cancellation': data.free_cancellation ? 'Yes' : 'No',
                    'Free cancellation until': hotelDate(data.free_cancellation_last_date, true),
                    'Supplier free cancellation': cancellation?.free_cancellation ? 'Yes' : 'No',
                    'Supplier deadline': hotelDate(cancellation?.free_cancellation_last_date, true),
                    'Modified supplier deadline': hotelDate(
                      cancellation?.free_cancellation_modified_last_date,
                      true
                    ),
                    'No-show fee': hotelMoney(cancellation?.no_show_fee)
                  }}
                />
                <section className='overflow-hidden rounded-lg border bg-card'>
                  <h2 className='border-b bg-muted/50 px-3 py-2 text-xs font-semibold'>
                    Cancellation fee timeline
                  </h2>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='h-8 text-xs'>After</TableHead>
                        <TableHead className='h-8 text-xs'>Fee</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {cancellation?.details?.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell className='py-2 text-xs'>
                            {hotelDate(item.from_date, true)}
                          </TableCell>
                          <TableCell className='py-2 text-xs'>{hotelMoney(item.fee)}</TableCell>
                        </TableRow>
                      ))}
                      {!cancellation?.details?.length && (
                        <TableRow>
                          <TableCell colSpan={2} className='py-4 text-xs text-muted-foreground'>
                            No cancellation fee schedule provided.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </section>
                <HotelInfo
                  title='Hotel extra charges'
                  values={{
                    'Payable amount': hotelMoney(
                      data.hotel_extra_charges?.total_payable_amount,
                      data.hotel_extra_charges?.payable_currency || 'BDT'
                    ),
                    Currency: data.hotel_extra_charges?.payable_currency,
                    Charges:
                      data.hotel_extra_charges?.charges_name
                        ?.map((value) =>
                          typeof value === 'string' ? value : JSON.stringify(value)
                        )
                        .join(', ') || '-'
                  }}
                />
              </TabsContent>
            </Tabs>
          </div>
          <aside className='min-w-0 space-y-3'>
            <HotelInfo
              title='Booking holder'
              values={{
                Name: [data.holder?.title, data.holder?.name, data.holder?.surname]
                  .filter(Boolean)
                  .join(' '),
                Nationality: data.holder?.client_nationality,
                Email: data.holder?.email ? (
                  <a href={'mailto:' + data.holder.email} className='text-primary'>
                    {data.holder.email}
                  </a>
                ) : (
                  '-'
                ),
                Phone: data.holder?.phone_number ? (
                  <a href={'tel:' + data.holder.phone_number}>{data.holder.phone_number}</a>
                ) : (
                  '-'
                )
              }}
            />
            <Tabs defaultValue='sell' className='overflow-hidden rounded-lg border bg-card'>
              <div className='border-b bg-muted/50 px-2 py-1'>
                <TabsList aria-label='Price breakdown' className='h-7'>
                  <TabsTrigger value='sell' className='text-xs'>
                    Sell price
                  </TabsTrigger>
                  <TabsTrigger value='supplier' className='text-xs'>
                    Supplier price
                  </TabsTrigger>
                </TabsList>
              </div>
              {['sell', 'supplier'].map((kind) => (
                <TabsContent key={kind} value={kind} className='px-3 pb-3'>
                  <dl className='space-y-2 text-xs'>
                    {Object.entries(
                      kind === 'sell'
                        ? {
                            Price: data.sell_price?.price,
                            Tax: data.sell_price?.tax,
                            Discount: data.sell_price?.discount,
                            Markup: data.sell_price?.markup,
                            'Agent markup': data.sell_price?.agent_markup,
                            'Agent discount': data.sell_price?.agent_discount,
                            'Total price': data.sell_price?.total_price
                          }
                        : {
                            Price: data.supplier_price?.price,
                            Tax: data.supplier_price?.tax,
                            'Total price': data.supplier_price?.total_price
                          }
                    ).map(([label, value]) => (
                      <div
                        key={label}
                        className={
                          label === 'Total price'
                            ? 'flex justify-between gap-2 border-t pt-2 font-semibold'
                            : 'flex justify-between gap-2'
                        }
                      >
                        <dt className='text-muted-foreground'>{label}</dt>
                        <dd className='tabular-nums'>{hotelMoney(value)}</dd>
                      </div>
                    ))}
                  </dl>
                </TabsContent>
              ))}
            </Tabs>
          </aside>
        </div>
      </div>
      {update && canWrite && (
        <UpdateHotelStatus id={id} current={data.status} onClose={() => setUpdate(false)} />
      )}
    </PageContainer>
  );
}
