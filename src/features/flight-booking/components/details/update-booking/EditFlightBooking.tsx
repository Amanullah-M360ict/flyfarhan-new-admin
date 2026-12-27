'use client';
import { LoadingButton as Button } from '@/components/ui/loading-button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/features/flight-booking/components/booking-form-fields';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { type TB2BFlightBookingDetails, UpdateFlightBooking } from '@/features/flight-booking/api';
import { toast } from 'sonner';

import { useQueryClient } from '@tanstack/react-query';
import { invalidateBookingRecords } from '@/features/flight-booking/api/service';
import type { TFlightAPIList } from '@/features/flight-booking/api/service';
import { format } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';

const updateBookingSchema = z.object({
  new_pnr: z.any().optional(),
  airline_pnr: z.any().optional(),
  new_provider_booking_ref: z.any().optional(),
  new_provider: z.string().optional(),
  remarks: z.string().optional(),
  booking_status: z.string(),
  ticket_issue_last_time: z.any().optional(),
  change_status: z.any().optional(),
  base_fare: z.string().min(1, 'Base fare is required'),
  total_tax: z.string().min(1, 'Total tax is required'),
  discount: z.string().optional(),
  convenience_fee: z.string().optional(),
  ait: z.string().optional(),
  vendor_total: z.string().optional(),
  tickets: z.array(
    z.object({
      passenger_id: z.string(),
      ticket_number: z.string().optional(),
      base_fare: z.string().min(1, 'Base fare is required'),
      total_tax: z.string().min(1, 'Total tax is required'),
      discount: z.string().optional(),
      convenience_fee: z.string().optional(),
      ait: z.string().optional(),
      vendor_total: z.string().optional()
    })
  )
});

export type UpdateBookingFormData = z.infer<typeof updateBookingSchema>;

const fareFields = [
  'base_fare',
  'total_tax',
  'discount',
  'convenience_fee',
  'ait',
  'vendor_total'
] as const;

type FareField = (typeof fareFields)[number];

export type UpdateFlightBookingPayload = Partial<
  Omit<UpdateBookingFormData, FareField | 'tickets'>
> & {
  travelers?: Array<{
    id: number;
    baggage_description: string;
  }>;
  root_fare?: Partial<Pick<UpdateBookingFormData, FareField>>;
  tickets?: Array<{
    passenger_id: string;
    ticket_number: string | undefined;
    fare: Pick<UpdateBookingFormData['tickets'][number], FareField>;
  }>;
};

interface EditFlightBookingProps {
  bookingData: TB2BFlightBookingDetails;
  flightAPI: TFlightAPIList[];
}

const EditFlightBooking = ({ bookingData, flightAPI }: EditFlightBookingProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const queryClient = useQueryClient();

  const form = useForm<UpdateBookingFormData>({
    resolver: zodResolver(updateBookingSchema),
    defaultValues: {
      new_pnr: bookingData?.pnr_code,
      airline_pnr: bookingData?.airline_pnr,
      new_provider_booking_ref: bookingData?.api_booking_id,
      new_provider: bookingData?.api,
      remarks: bookingData?.remarks || '',
      booking_status: bookingData?.booking_status,
      change_status: bookingData?.change_status,
      ticket_issue_last_time: bookingData?.ticket_issue_last_time,
      base_fare: bookingData?.pricing?.base_fare?.toString() || '',
      total_tax: bookingData?.pricing?.total_tax?.toString() || '',
      discount: bookingData?.pricing?.total_discount?.toString() || '',
      convenience_fee: bookingData?.pricing?.total_convenience_fee?.toString() || '',
      ait: bookingData?.pricing?.ait?.toString() || '',
      vendor_total: bookingData?.pricing?.vendor_amount?.toString() || '',
      tickets: bookingData?.traveler.map((t) => ({
        passenger_id: t?.id?.toString(),
        ticket_number: t?.ticket_number || '',
        base_fare: t?.fare?.base_fare?.toString() || '',
        total_tax: t?.fare?.total_tax?.toString() || '',
        discount: t?.fare?.discount?.toString() || '',
        convenience_fee: t?.fare?.convenience_fee?.toString() || '',
        ait: t?.fare?.ait?.toString() || '0',
        vendor_total: t?.fare?.vendor_total?.toString() || '0'
      }))
    }
  });

  const onSubmit = async (data: UpdateBookingFormData) => {
    try {
      const dirtyFields = form.formState.dirtyFields;
      const body: UpdateFlightBookingPayload = {};
      const topLevelFields = [
        'new_pnr',
        'airline_pnr',
        'new_provider_booking_ref',
        'new_provider',
        'remarks',
        'booking_status',
        'ticket_issue_last_time',
        'change_status'
      ] as const;

      topLevelFields.forEach((field) => {
        if (dirtyFields[field]) {
          body[field] = data[field];
        }
      });

      const rootFare = fareFields.reduce<Partial<Pick<UpdateBookingFormData, FareField>>>(
        (changedFare, field) => {
          if (dirtyFields[field]) {
            changedFare[field] = data[field];
          }
          return changedFare;
        },
        {}
      );

      if (Object.keys(rootFare).length > 0) {
        body.root_fare = rootFare;
      }

      const changedTickets = (dirtyFields.tickets || []).flatMap((dirtyTicket, index) => {
        if (!dirtyTicket) return [];

        const hasChangedField =
          Boolean(dirtyTicket.ticket_number) ||
          fareFields.some((field) => Boolean(dirtyTicket[field]));

        if (!hasChangedField) return [];

        const ticket = data.tickets[index];
        const changedTicket: NonNullable<UpdateFlightBookingPayload['tickets']>[number] = {
          passenger_id: ticket.passenger_id,
          ticket_number: ticket.ticket_number,
          fare: {
            base_fare: ticket.base_fare,
            total_tax: ticket.total_tax,
            discount: ticket.discount,
            convenience_fee: ticket.convenience_fee,
            ait: ticket.ait,
            vendor_total: ticket.vendor_total
          }
        };

        return [changedTicket];
      });

      if (changedTickets.length > 0) {
        body.tickets = changedTickets;
      }

      if (Object.keys(body).length === 0) {
        toast.info('No changes to update');
        return;
      }

      const res = await UpdateFlightBooking(body, bookingData.booking_id);

      if (res.success) {
        toast.success(res.message);
        form.reset(data);
        setIsOpen(false);
        void invalidateBookingRecords(queryClient);
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update booking');
    }
  };

  const disabled = ['issued', 'booking-cancelled'].includes(bookingData?.booking_status);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) form.reset();
        setIsOpen(open);
      }}
    >
      <DialogTrigger
        render={
          <Button
            className='flex items-center gap-2 rounded border-none p-4 px-3 text-sm capitalize shadow-none'
            variant={'outline'}
          />
        }
      >
        <Pencil size={17} className='text-[#1D4ED8] dark:text-primary' /> Update Booking
      </DialogTrigger>
      <DialogContent className='max-h-[90dvh] min-w-0 overflow-y-auto sm:max-w-[1100px]'>
        <DialogHeader>
          <DialogTitle>Update Flight Booking</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
            <div className='grid min-w-0 grid-cols-1 gap-6 md:grid-cols-[minmax(240px,1fr)_minmax(0,2fr)]'>
              <div className='space-y-4'>
                <h3 className='flex items-center gap-2 font-semibold'>
                  <span>ℹ️</span> BOOKING INFORMATION
                </h3>
                <div className='space-y-4'>
                  <FormField
                    control={form.control}
                    name='new_pnr'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>New PNR</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder='Enter new PNR' disabled={disabled} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='airline_pnr'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Airline PNR</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder='Enter Airline PNR' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='new_provider_booking_ref'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Provider Booking ID</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder='Provider Booking ID' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='new_provider'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>PNR Provider</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          disabled={disabled}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select provider' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {flightAPI?.map((api) => (
                              <SelectItem key={api.id} value={api.api}>
                                {api.api}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormItem>
                    <FormLabel>Existing PNR</FormLabel>
                    <FormControl>
                      <Input value={bookingData?.pnr_code} className='bg-muted' disabled />
                    </FormControl>
                  </FormItem>

                  <FormItem>
                    <FormLabel>Route</FormLabel>
                    <FormControl>
                      <Input value={bookingData?.route} className='bg-muted' disabled />
                    </FormControl>
                  </FormItem>

                  <FormField
                    control={form.control}
                    name='booking_status'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Booking Status <span className='text-destructive'>*</span>
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          disabled={disabled}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select status' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='pending' disabled>
                              Pending
                            </SelectItem>
                            <SelectItem value='booked'>Booked</SelectItem>
                            <SelectItem value='processing'>In Process</SelectItem>
                            <SelectItem value='issued'>Ticketed</SelectItem>
                            <SelectItem value='booking-cancelled'>Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='change_status'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Change Status </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select Change Status' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='VOID'>VOID</SelectItem>
                            <SelectItem value='REFUND'>REFUND</SelectItem>
                            <SelectItem value='REISSUE'>REISSUE</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='ticket_issue_last_time'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ticket Issue Last Time</FormLabel>
                        <FormControl>
                          <Input
                            type='datetime-local'
                            placeholder='Enter Ticket Issue Last Time'
                            defaultValue={
                              field.value ? format(new Date(field.value), "yyyy-MM-dd'T'HH:mm") : ''
                            }
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='remarks'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Remarks</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder='Enter remarks'
                            className='resize-none'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <h1 className=''> Total Pricing</h1>
                <div className='grid grid-cols-2 gap-4 border-t pt-1'>
                  <FormField
                    control={form.control}
                    name={`base_fare`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Base Fare</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder='Enter base fare' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`total_tax`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total Tax</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder='Enter total tax' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`discount`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Discount</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder='Enter discount' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`ait`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>AIT</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder='Enter AIT' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`convenience_fee`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Convenience Fee</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder='Enter convenience fee' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`vendor_total`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vendor Total</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder='Enter vendor total' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Passenger Information */}
              <div className='min-w-0 space-y-4'>
                <h3 className='flex items-center gap-2 font-semibold'>
                  <span>👤</span> PASSENGER INFORMATION
                </h3>
                {bookingData?.traveler?.map((passenger: any, index: number) => (
                  <Card key={passenger.id} className='overflow-hidden'>
                    <CardContent className='min-w-0 space-y-4 overflow-x-auto p-4'>
                      <table className='w-full border-collapse text-sm'>
                        <tbody>
                          <tr>
                            <td className='border p-2 font-medium'>Ticket Number:</td>
                            <td className='border p-2'>{passenger.ticket_number || 'N/A'}</td>
                            <td className='border p-2 font-medium'>Name:</td>
                            <td className='border p-2'>{`${passenger.first_name}/ ${passenger.last_name}`}</td>
                          </tr>
                          <tr>
                            <td className='border p-2 font-medium'>Date of Birth:</td>
                            <td className='border p-2'>
                              {new Date(passenger.date_of_birth)
                                .toLocaleDateString('en-GB', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric'
                                })
                                .replace(/ /g, '-')}
                            </td>
                            <td className='border p-2 font-medium'>Gender:</td>
                            <td className='border p-2'>{passenger.gender}</td>
                          </tr>
                          <tr>
                            <td className='border p-2 font-medium'>Contact:</td>
                            <td className='border p-2'>{passenger.contact_number}</td>
                            <td className='border p-2 font-medium'>Email:</td>
                            <td className='border p-2'>{passenger.email}</td>
                          </tr>
                          <tr>
                            <td className='border p-2 font-medium'>Passport:</td>
                            <td className='border p-2'>{passenger.passport_number}</td>
                            <td className='border p-2 font-medium'>Passport Expiry:</td>
                            <td className='border p-2'>
                              {passenger.passport_expiry_date
                                ? new Date(passenger.passport_expiry_date)
                                    .toLocaleDateString('en-GB', {
                                      day: '2-digit',
                                      month: 'short',
                                      year: 'numeric'
                                    })
                                    .replace(/ /g, '-')
                                : 'N/A'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                      <FormField
                        control={form.control}
                        name={`tickets.${index}.ticket_number`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Ticket Number for {passenger.reference} {passenger.first_name}
                            </FormLabel>
                            <FormControl>
                              <Input {...field} placeholder='Enter ticket number' />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className='grid grid-cols-2 gap-4 border-t pt-2 sm:grid-cols-4'>
                        <FormField
                          control={form.control}
                          name={`tickets.${index}.base_fare`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Base Fare</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder='Enter base fare' />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`tickets.${index}.total_tax`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Total Tax</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder='Enter total tax' />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`tickets.${index}.discount`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Discount</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder='Enter discount' />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`tickets.${index}.ait`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>AIT</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder='Enter AIT' />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`tickets.${index}.convenience_fee`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Convenience Fee</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder='Enter convenience fee' />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`tickets.${index}.vendor_total`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Vendor Total</FormLabel>
                              <FormControl>
                                <Input {...field} placeholder='Enter vendor total' />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className='flex justify-end gap-2'>
              <Button
                variant='outline'
                type='button'
                onClick={() => {
                  form.reset();
                  setIsOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button type='submit'>Update Booking</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditFlightBooking;
