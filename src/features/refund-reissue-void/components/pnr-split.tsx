'use client';

import { requestApi, requestKey } from '../api/service';
import { useQueryClient } from '@tanstack/react-query';
import { invalidateBookingRecords } from '@/features/flight-booking/api/service';
import { useRef, useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';

import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/features/flight-booking/components/booking-form-fields';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

import { toast } from 'sonner';
import { TB2BFlightBookingDetails } from '@/features/flight-booking/api/types';
import type { TB2CFlightBookingDetails } from '@/features/b2c-flight-booking/api/types';

type Props = {
  data: TB2CFlightBookingDetails | TB2BFlightBookingDetails;
  onSplit?: (body: unknown) => Promise<{ success: boolean; message?: string }>;
  onSaved?: () => Promise<unknown>;
  id: string;
};

const formSchema = z.object({
  booking: z.object({
    api: z.string().min(1, 'API is required'),
    pnr_code: z.string().min(1, 'PNR code is required'),
    api_booking_id: z.string().optional(),
    refundable: z.boolean(),
    status: z.string().min(1, 'Status is required'),
    reissue_reason: z.string().optional()
  }),
  pricing: z.object({
    base_fare: z.number().min(0, 'Base fare must be positive'),
    total_tax: z.number().min(0, 'Total tax must be positive'),
    total_discount: z.number().min(0, 'Total discount must be positive'),
    total_convenience_fee: z.number().min(0, 'Convenience fee must be positive'),
    vendor_tax: z.number().min(0, 'Vendor tax must be positive'),
    vendor_discount: z.number().min(0, 'Vendor discount must be positive'),
    vendor_convenience_fee: z.number().min(0, 'Vendor convenience fee must be positive'),
    vendor_extra_amount: z.number().min(0, 'Vendor extra amount must be positive')
  }),
  travelers: z.array(
    z.object({
      id: z.number(),
      phone: z.string().min(1, 'Phone is required'),
      email: z.string().email('Invalid email address'),
      is_lead_passenger: z.boolean(),
      ticket_number: z.string().min(1, 'Ticket number is required'),
      ticket_status: z.string().min(1, 'Ticket status is required'),
      fare: z.object({
        base_fare: z.number().min(0, 'Base fare must be positive'),
        total_tax: z.number().min(0, 'Total tax must be positive'),
        discount: z.number().min(0, 'Discount must be positive'),
        convenience_fee: z.number().min(0, 'Convenience fee must be positive'),
        ait: z.number().min(0, 'AIT must be positive')
      })
    })
  ),
  segments: z.array(
    z.object({
      id: z.union([z.string(), z.number()]),
      origin: z.string().min(1, 'Origin is required'),
      destination: z.string().min(1, 'Destination is required'),
      flight_number: z.string().min(1, 'Flight number is required'),
      airline_code: z.string().min(1, 'Airline code is required'),
      class: z.string().optional(),
      baggage: z.string().optional(),
      stoppage: z.number().min(0, 'Stoppage must be positive'),
      duration: z.number().min(0, 'Duration must be positive'),
      departure_date: z.string().min(1, 'Departure date is required'),
      arrival_date: z.string().min(1, 'Arrival date is required'),
      departure_time: z.string().min(1, 'Departure time is required'),
      arrival_time: z.string().min(1, 'Arrival time is required')
    })
  )
});

type FormData = z.infer<typeof formSchema>;

const PnrSplit = ({ data, id, onSplit, onSaved }: Props) => {
  const [step, setStep] = useState<'select' | 'form'>('select');
  const [selectedTravelers, setSelectedTravelers] = useState<number[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      booking: {
        api: 'SABRE',
        pnr_code: '',
        api_booking_id: '',
        refundable: false,
        status: 'issued',
        reissue_reason: ''
      },
      pricing: {
        base_fare: 0,
        total_tax: 0,
        total_discount: 0,
        total_convenience_fee: 0,
        vendor_tax: 0,
        vendor_discount: 0,
        vendor_convenience_fee: 0,
        vendor_extra_amount: 0
      },
      travelers: [],
      segments: []
    }
  });

  const { fields: travelerFields } = useFieldArray({
    control: form.control,
    name: 'travelers'
  });

  const {
    fields: segmentFields,
    append: appendSegment,
    remove: removeSegment
  } = useFieldArray({
    control: form.control,
    name: 'segments'
  });

  const handleTravelerSelection = (travelerId: number, checked: boolean) => {
    if (checked) {
      setSelectedTravelers([...selectedTravelers, travelerId]);
    } else {
      setSelectedTravelers(selectedTravelers.filter((id) => id !== travelerId));
    }
  };

  const proceedToForm = () => {
    if (selectedTravelers.length === 0) return;
    const selectedTravelerData = data.traveler.filter((t) => selectedTravelers.includes(t.id));
    const formData = {
      booking: {
        api: data?.api,
        pnr_code: '',
        api_booking_id: '',
        refundable: data.refundable,
        status: 'issued' as const,
        reissue_reason: selectedTravelerData[0]?.status_change_req?.client_note || ''
      },
      pricing: {
        base_fare: data.pricing.base_fare,
        total_tax: data.pricing.total_tax,
        total_discount: data.pricing.total_discount,
        total_convenience_fee: data.pricing.total_convenience_fee,
        vendor_tax: data.pricing.vendor_tax,
        vendor_discount: data.pricing.vendor_discount,
        vendor_convenience_fee: data.pricing.vendor_convenience_fee,
        vendor_extra_amount: 0
      },
      travelers: selectedTravelerData.map((traveler, index) => ({
        id: traveler.id,
        phone: traveler.contact_number,
        email: traveler.email,
        is_lead_passenger: index === 0,
        ticket_number: traveler.ticket_number,
        ticket_status: traveler.ticket_status,
        fare: {
          base_fare: traveler.fare.base_fare,
          total_tax: traveler.fare.total_tax,
          discount: traveler.fare.discount,
          convenience_fee: traveler.fare.convenience_fee,
          ait: traveler.fare.ait
        }
      })),
      segments: data?.segment.map((segment) => ({
        id: segment.id,
        origin: segment.origin,
        destination: segment.destination,
        flight_number: segment.flight_number,
        airline_code: segment.airline_code,
        class: segment.class,
        baggage: segment.baggage,
        stoppage: segment.stoppage,
        duration: segment.duration,
        departure_date: segment.departure_date,
        arrival_date: segment.arrival_date,
        departure_time: segment.departure_time,
        arrival_time: segment.arrival_time
      }))
    };
    form.reset(formData);
    setStep('form');
  };
  const travelers = useWatch({ control: form.control, name: 'travelers' });
  const queryClient = useQueryClient();
  const submitting = useRef(false);

  const onSubmit = async (formData: FormData) => {
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    try {
      const submitData = {
        booking_id: data.id,
        traveler_ids: selectedTravelers,
        data: formData
      };

      const res = onSplit
        ? await onSplit(submitData)
        : await requestApi('/' + id + '/split-pnr-new-booking', {
            method: 'POST',
            body: JSON.stringify(submitData)
          });
      if (res.success) {
        if (onSaved) await onSaved();
        else
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: requestKey }),
            invalidateBookingRecords(queryClient)
          ]);
        toast.success(res.message);
        setIsOpen(false);
        setSelectedTravelers([]);
        form.reset();
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'PNR split failed');
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  return (
    <div>
      <Sheet
        open={isOpen}
        onOpenChange={(open) => {
          if (!loading) setIsOpen(open);
        }}
      >
        <SheetTrigger render={<Button variant='outline' size='sm' />}>
          <Icons.teams className='h-4 w-4' /> PNR Split
        </SheetTrigger>
        <SheetContent className='overflow-y-auto sm:max-w-4xl'>
          <SheetHeader>
            <SheetTitle className='flex items-center gap-2'>
              <Icons.teams className='h-5 w-5' />
              PNR Split - {data?.pnr_code ? data?.pnr_code : ''}
            </SheetTitle>
            <SheetDescription>
              {step === 'select'
                ? 'Select travelers to split into a new PNR'
                : 'Configure the new PNR details'}
            </SheetDescription>
          </SheetHeader>

          {step === 'select' && (
            <div className='space-y-6 py-6'>
              <Card>
                <CardHeader>
                  <CardTitle className='text-lg'>Current Booking Details</CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='grid grid-cols-4 gap-4 text-sm'>
                    <div>
                      <Label className='text-muted-foreground'>PNR Code</Label>
                      <p className='font-medium'>{data.pnr_code}</p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground'>Route</Label>
                      <p className='font-medium'>{data.route}</p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground'>Total Passengers</Label>
                      <p className='font-medium'>{data?.total_passenger}</p>
                    </div>
                    <div>
                      <Label className='text-muted-foreground'>Status</Label>
                      <Badge variant='secondary'>{data.status || data.booking_status}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className='text-lg'>Select Travelers for Split</CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  {data.traveler.map((traveler) => (
                    <div
                      key={traveler.id}
                      className='flex items-center space-x-3 rounded-lg border p-3'
                    >
                      <Checkbox
                        id={`traveler-${traveler.id}`}
                        checked={selectedTravelers.includes(traveler.id)}
                        onCheckedChange={(checked) =>
                          handleTravelerSelection(traveler.id, checked as boolean)
                        }
                      />
                      <div className='flex-1'>
                        <div className='flex items-center gap-2'>
                          <Icons.user className='h-4 w-4 text-muted-foreground' />
                          <span className='font-medium'>
                            {traveler.reference} {traveler.first_name} {traveler.last_name}
                          </span>
                          <Badge variant='outline'>{traveler.type}</Badge>
                        </div>
                        <div className='mt-1 text-sm text-muted-foreground'>
                          Ticket: {traveler.ticket_number} | {traveler.email} |{' '}
                          {traveler.contact_number}
                        </div>
                      </div>
                      <div className='text-right'>
                        <div className='font-medium'>৳{traveler.fare.total_price}</div>
                        <Badge
                          variant={traveler.ticket_status === 'ISSUED' ? 'default' : 'secondary'}
                        >
                          {traveler.ticket_status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <div className='flex justify-between'>
                <Button variant='outline' onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={proceedToForm}
                  disabled={selectedTravelers.length === 0}
                  className='gap-2'
                >
                  Continue with {selectedTravelers.length} traveler(s)
                </Button>
              </div>
            </div>
          )}

          {step === 'form' && (
            <Form {...form}>
              <form
                onSubmit={(event) => {
                  void form.handleSubmit(onSubmit)(event);
                }}
                className='space-y-6 py-6'
              >
                {/* Booking Details */}
                <Card>
                  <CardHeader>
                    <CardTitle className='flex items-center gap-2'>
                      <Icons.plane className='h-5 w-5' />
                      Booking Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <div className='grid grid-cols-4 gap-4'>
                      <FormField
                        control={form.control}
                        name='booking.api'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>API *</FormLabel>
                            <FormControl>
                              <Input placeholder='Enter API' {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='booking.pnr_code'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>PNR Code *</FormLabel>
                            <FormControl>
                              <Input placeholder='Enter new PNR code' {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name='booking.refundable'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Refundable</FormLabel>
                            <Select
                              onValueChange={(value) => field.onChange(value === 'true')}
                              value={field.value.toString()}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder='Select refundable status' />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value='true'>Yes</SelectItem>
                                <SelectItem value='false'>No</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='booking.status'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Status *</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder='Select status' />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value='issued'>Issued</SelectItem>
                                <SelectItem value='pending'>Pending</SelectItem>
                                <SelectItem value='cancelled'>Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name='booking.reissue_reason'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Reissue Reason</FormLabel>
                          <FormControl>
                            <Textarea placeholder='Enter reason for reissue' {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                {/* Pricing */}
                <Card>
                  <CardHeader>
                    <CardTitle className='flex items-center gap-2'>
                      <Icons.creditCard className='h-5 w-5' />
                      Pricing Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className='grid grid-cols-4 gap-4'>
                      <FormField
                        control={form.control}
                        name='pricing.base_fare'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Base Fare *</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                placeholder='Enter base fare'
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='pricing.total_tax'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Total Tax *</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                placeholder='Enter total tax'
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='pricing.total_discount'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Total Discount</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                placeholder='Enter total discount'
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='pricing.total_convenience_fee'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Convenience Fee</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                placeholder='Enter convenience fee'
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='pricing.vendor_tax'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vendor Tax</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                placeholder='Enter vendor tax'
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='pricing.vendor_discount'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vendor Discount</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                placeholder='Enter vendor discount'
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='pricing.vendor_convenience_fee'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vendor Convenience Fee</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                placeholder='Enter vendor convenience fee'
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='pricing.vendor_extra_amount'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vendor Extra Amount</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                placeholder='Enter vendor extra amount'
                                {...field}
                                onChange={(e) => field.onChange(Number(e.target.value))}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Travelers */}
                <Card>
                  <CardHeader>
                    <CardTitle className='flex items-center gap-2'>
                      <Icons.teams className='h-5 w-5' />
                      Travelers ({travelerFields.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    {travelerFields.map((traveler, index) => (
                      <div key={traveler.id} className='space-y-4 rounded-lg border p-4'>
                        <div className='flex items-center justify-between'>
                          <h4 className='font-medium'>Traveler {index + 1}</h4>
                          <div className='flex items-center gap-2'>
                            <Button
                              type='button'
                              size='sm'
                              variant={travelers[index]?.is_lead_passenger ? 'default' : 'outline'}
                              onClick={() => {
                                const travelers = form.getValues('travelers');
                                travelers.forEach((_, i) => {
                                  form.setValue(`travelers.${i}.is_lead_passenger`, i === index);
                                });
                              }}
                            >
                              {travelers[index]?.is_lead_passenger
                                ? 'Lead Passenger'
                                : 'Set as Lead'}
                            </Button>
                            <Badge variant='outline'>{travelers[index]?.ticket_status}</Badge>
                          </div>
                        </div>

                        <div className='grid grid-cols-4 gap-4'>
                          <FormField
                            control={form.control}
                            name={`travelers.${index}.phone`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Phone *</FormLabel>
                                <FormControl>
                                  <Input placeholder='Enter phone number' {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`travelers.${index}.email`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Email *</FormLabel>
                                <FormControl>
                                  <Input placeholder='Enter email address' {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`travelers.${index}.ticket_number`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ticket Number *</FormLabel>
                                <FormControl>
                                  <Input placeholder='Enter ticket number' {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`travelers.${index}.ticket_status`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ticket Status</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder='Select status' />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value='ISSUED'>ISSUED</SelectItem>
                                    <SelectItem value='PENDING'>PENDING</SelectItem>
                                    <SelectItem value='CANCELLED'>CANCELLED</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        {/* Traveler Fare */}
                        <div className='border-t pt-4'>
                          <h5 className='mb-3 font-medium'>Fare Details</h5>
                          <div className='grid grid-cols-4 gap-4'>
                            <FormField
                              control={form.control}
                              name={`travelers.${index}.fare.base_fare`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Base Fare</FormLabel>
                                  <FormControl>
                                    <Input
                                      type='number'
                                      placeholder='Enter base fare'
                                      {...field}
                                      onChange={(e) => field.onChange(Number(e.target.value))}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`travelers.${index}.fare.total_tax`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Total Tax</FormLabel>
                                  <FormControl>
                                    <Input
                                      type='number'
                                      placeholder='Enter total tax'
                                      {...field}
                                      onChange={(e) => field.onChange(Number(e.target.value))}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`travelers.${index}.fare.discount`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Discount</FormLabel>
                                  <FormControl>
                                    <Input
                                      type='number'
                                      placeholder='Enter discount'
                                      {...field}
                                      onChange={(e) => field.onChange(Number(e.target.value))}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`travelers.${index}.fare.ait`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>AIT</FormLabel>
                                  <FormControl>
                                    <Input
                                      type='number'
                                      placeholder='Enter AIT'
                                      {...field}
                                      onChange={(e) => field.onChange(Number(e.target.value))}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name={`travelers.${index}.fare.convenience_fee`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Convenience Fee</FormLabel>
                                  <FormControl>
                                    <Input
                                      type='number'
                                      placeholder='Enter convenience fee'
                                      {...field}
                                      onChange={(e) => field.onChange(Number(e.target.value))}
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Segments */}
                <Card>
                  <CardHeader>
                    <CardTitle className='flex items-center justify-between gap-2'>
                      <div className='flex items-center gap-2'>
                        <Icons.plane className='h-5 w-5' />
                        Flight Segments ({segmentFields.length})
                      </div>
                      <Button
                        type='button'
                        size='sm'
                        onClick={() => {
                          appendSegment({
                            id: Date.now(),
                            origin: '',
                            destination: '',
                            flight_number: '',
                            airline_code: '',
                            class: '',
                            baggage: '',
                            stoppage: 0,
                            duration: 0,
                            departure_date: '',
                            arrival_date: '',
                            departure_time: '',
                            arrival_time: ''
                          });
                        }}
                        className='gap-2'
                      >
                        <Icons.add className='h-4 w-4' />
                        Add Segment
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    {segmentFields.map((segment, index) => (
                      <div key={segment.id} className='space-y-4 rounded-lg border p-4'>
                        <div className='flex items-center justify-between'>
                          <h4 className='font-medium'>Segment {index + 1}</h4>
                          {index !== 0 && segmentFields.length > 1 && (
                            <Button
                              type='button'
                              size='sm'
                              variant='destructive'
                              onClick={() => removeSegment(index)}
                              className='gap-2'
                            >
                              <Icons.trash className='h-4 w-4' />
                              Remove
                            </Button>
                          )}
                        </div>

                        <div className='grid grid-cols-4 gap-4'>
                          <FormField
                            control={form.control}
                            name={`segments.${index}.flight_number`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Flight Number *</FormLabel>
                                <FormControl>
                                  <Input placeholder='Enter flight number' {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`segments.${index}.airline_code`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Airline Code *</FormLabel>
                                <FormControl>
                                  <Input placeholder='Enter airline code' {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`segments.${index}.origin`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Origin *</FormLabel>
                                <FormControl>
                                  <Input placeholder='Enter origin airport' {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`segments.${index}.destination`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Destination *</FormLabel>
                                <FormControl>
                                  <Input placeholder='Enter destination airport' {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`segments.${index}.class`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Class</FormLabel>
                                <FormControl>
                                  <Input placeholder='Enter class (e.g., Economy)' {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`segments.${index}.baggage`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Baggage</FormLabel>
                                <FormControl>
                                  <Input placeholder='Enter baggage allowance' {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`segments.${index}.departure_date`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Departure Date *</FormLabel>
                                <FormControl>
                                  <Input type='date' {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`segments.${index}.arrival_date`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Arrival Date *</FormLabel>
                                <FormControl>
                                  <Input type='date' {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`segments.${index}.departure_time`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Departure Time *</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder='HH:MM:SS+TZ (e.g., 10:15:00+06:00)'
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`segments.${index}.arrival_time`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Arrival Time *</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder='HH:MM:SS+TZ (e.g., 11:30:00+06:00)'
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`segments.${index}.stoppage`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Stoppage</FormLabel>
                                <FormControl>
                                  <Input
                                    type='number'
                                    placeholder='Number of stops'
                                    {...field}
                                    onChange={(e) => field.onChange(Number(e.target.value))}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`segments.${index}.duration`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Duration (minutes)</FormLabel>
                                <FormControl>
                                  <Input
                                    type='number'
                                    placeholder='Flight duration in minutes'
                                    {...field}
                                    onChange={(e) => field.onChange(Number(e.target.value))}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    ))}

                    {segmentFields.length === 0 && (
                      <div className='py-8 text-center text-muted-foreground'>
                        <Icons.plane className='mx-auto mb-4 h-12 w-12 opacity-50' />
                        <p>
                          No segments added yet. Click &quot;Add Segment&quot; to add flight
                          segments.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div className='flex justify-between'>
                  <Button type='button' variant='outline' onClick={() => setStep('select')}>
                    Back
                  </Button>
                  <div className='flex gap-2'>
                    <Button type='button' variant='outline' onClick={() => setIsOpen(false)}>
                      Cancel
                    </Button>
                    <Button type='submit' className='gap-2' disabled={loading}>
                      Submit PNR Split
                    </Button>
                  </div>
                </div>
              </form>
            </Form>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default PnrSplit;
