'use client';

import React, { useEffect, useState } from 'react';
import type { Control } from 'react-hook-form';
import type { PnrImportData } from '../api/types';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { invalidateBookingRecords } from '@/features/flight-booking/api/service';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LoadingButton as Button } from '@/components/ui/loading-button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from './booking-form-fields';
import { Separator } from '@/components/ui/separator';
import { PaginatedAgencySelect } from './lookups';
import { SelectAirport } from './lookups';
import { SelectAirline } from './lookups';
import { SelectCountry } from './lookups';
import { CreateManualBooking, GetPNRDetails, ManualBookingPrefill } from '../api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { TFlightAPIList } from '../api/service';
import { IAgency } from '../api/service';
import { Plane, User, CreditCard, Trash2, Plus, Loader2, Save } from 'lucide-react';

// Zod Schema representing the exact API payload
const fareV2Schema = z.object({
  base_fare: z.coerce.number<number>().min(0, 'Must be 0 or more'),
  total_tax: z.coerce.number<number>().min(0, 'Must be 0 or more'),
  total_discount: z.coerce.number<number>().min(0, 'Must be 0 or more'),
  total_convenience_fee: z.coerce.number<number>().min(0, 'Must be 0 or more'),
  vendor_tax: z.coerce.number<number>().min(0, 'Must be 0 or more'),
  vendor_discount: z.coerce.number<number>().min(0, 'Must be 0 or more'),
  vendor_convenience_fee: z.coerce.number<number>().min(0, 'Must be 0 or more'),
  vendor_extra_amount: z.coerce.number<number>().min(0, 'Must be 0 or more').optional(),
  final_payable_amount: z.coerce.number<number>().min(0, 'Must be 0 or more'),
  ait: z.coerce.number<number>().min(0, 'Must be 0 or more')
});

const flightSchema = z.object({
  airline_code: z.string().min(1, 'Required'),
  flight_number: z.string().min(1, 'Required'),
  origin: z.string().min(1, 'Required'),
  destination: z.string().min(1, 'Required'),
  class: z.string().min(1, 'Required'),
  baggage: z.string().min(1, 'Required'),
  departure_date: z.string().min(1, 'Required'),
  departure_time: z.string().min(1, 'Required'),
  departure_terminal: z.string().optional(),
  arrival_date: z.string().min(1, 'Required'),
  arrival_time: z.string().min(1, 'Required'),
  arrival_terminal: z.string().optional(),
  aircraft: z.string().optional(),
  duration: z.coerce.number<number>().min(0),
  stoppage: z.coerce.number<number>().min(0),
  leg_group: z.string(),
  segment_key: z.string()
});

const travelerSchema = z.object({
  key: z.string(),
  type: z.string().min(1, 'Required'),
  reference: z.string().min(1, 'Required'),
  first_name: z.string().min(1, 'Required'),
  last_name: z.string().min(1, 'Required'),
  phone: z.string().optional(),
  email: z.string().optional(),
  date_of_birth: z.string().min(1, 'Required'),
  gender: z.string().min(1, 'Required'),
  passport_number: z.string().optional(),
  passport_expiry_date: z.string().optional(),
  issuing_country: z.string().min(1, 'Required'),
  nationality: z.string().min(1, 'Required'),
  is_lead_passenger: z.boolean(),
  ticket_number: z.string().optional(),
  ticket_status: z.string(),
  fareV2: z.object({
    base_fare: z.coerce.number<number>().min(0),
    total_tax: z.coerce.number<number>().min(0),
    total_discount: z.coerce.number<number>().min(0),
    total_convenience_fee: z.coerce.number<number>().min(0),
    vendor_tax: z.coerce.number<number>().min(0),
    vendor_discount: z.coerce.number<number>().min(0),
    vendor_convenience_fee: z.coerce.number<number>().min(0),
    final_payable_amount: z.coerce.number<number>().min(0),
    ait: z.coerce.number<number>().min(0)
  })
});

const legSchema = z.object({
  segments: z.array(flightSchema).min(1, 'At least one segment is required')
});

const manualBookingFormSchema = z.object({
  agency_id: z.string().min(1, 'Agency is required'),
  api: z.string().min(1, 'API is required'),
  gds_pnr: z.string().min(1, 'GDS PNR is required'),
  airline_pnr: z.string().optional(),
  api_booking_id: z.string().optional(),
  status: z.enum(['booked', 'processing', 'issued']),
  payment: z.string(),
  journey_type: z.string(),
  refundable: z.boolean(),
  plating_carrier: z.string().min(1, 'Plating Carrier is required'),
  fareV2: fareV2Schema,
  legs: z.array(legSchema).min(1, 'At least one flight is required'),
  travelers: z.array(travelerSchema).min(1, 'At least one traveler is required')
});

type FormValues = z.infer<typeof manualBookingFormSchema>;

interface Props {
  flightAPIList: TFlightAPIList[];
  initialAgencies: IAgency[];
  initialPrefill?: ManualBookingPrefill;
  failedAttemptError?: string;
}

interface PnrImportModalProps {
  onImport: (data: PnrImportData) => void;
  initialAgencies: IAgency[];
  flightAPIList: TFlightAPIList[];
}

function PnrImportModal({ onImport, initialAgencies, flightAPIList }: PnrImportModalProps) {
  const [open, setOpen] = useState(false);
  const [agencyId, setAgencyId] = useState('');
  const [pnr, setPnr] = useState('');
  const [gds, setGds] = useState('SABRE');
  const [importing, setImporting] = useState(false);

  const handleImportSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!agencyId) {
      toast.error('Please select an agency');
      return;
    }
    if (!pnr) {
      toast.error('Please enter a PNR');
      return;
    }

    setImporting(true);
    try {
      const response = await GetPNRDetails({
        agency_id: Number(agencyId),
        pnr: pnr.trim(),
        gds
      });

      if (response.success && response.data) {
        onImport(response.data);
        toast.success(response.message || 'PNR details imported successfully!');
        setOpen(false);
        setPnr('');
      } else {
        toast.error(response.message || 'Failed to import PNR details.');
      }
    } catch (err) {
      console.error(err);
      toast.error('An error occurred during PNR import.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type='button'
            variant='outline'
            size='sm'
            className='h-8 gap-1.5 border-primary/30 text-xs font-semibold text-primary hover:bg-primary/10 border-primary/30 text-primary hover:bg-primary/10'
          />
        }
      >
        <Plane className='h-3.5 w-3.5 text-primary' />
        PNR Import
      </DialogTrigger>
      <DialogContent className='sm:max-w-[425px]'>
        <DialogHeader>
          <DialogTitle className='text-sm font-bold'>Import GDS PNR</DialogTitle>
          <DialogDescription className='text-xs'>
            Enter GDS booking details to fetch and pre-fill the manual booking form.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleImportSubmit} className='space-y-4 py-2 text-xs'>
          {/* Agency */}
          <div className='flex flex-col gap-1'>
            <span className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
              Agency *
            </span>
            <PaginatedAgencySelect
              value={agencyId}
              onChange={setAgencyId}
              initialAgencies={initialAgencies}
            />
          </div>

          {/* GDS PNR */}
          <div className='flex flex-col gap-1'>
            <span className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
              PNR Code *
            </span>
            <Input
              placeholder='e.g. PQFGTC'
              value={pnr}
              onChange={(e) => setPnr(e.target.value.toUpperCase())}
              className='h-[38px] font-mono text-xs uppercase'
            />
          </div>

          {/* GDS/API list */}
          <div className='flex flex-col gap-1'>
            <span className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
              GDS / API Provider *
            </span>
            <Select value={gds} onValueChange={(value) => setGds(value ?? '')}>
              <SelectTrigger className='h-[38px] text-xs'>
                <SelectValue placeholder='Select GDS' />
              </SelectTrigger>
              <SelectContent>
                {flightAPIList.map((api) => (
                  <SelectItem key={api.id} value={api.api}>
                    {api.api}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='flex justify-end gap-2 pt-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='h-8 text-xs'
              onClick={() => setOpen(false)}
              disabled={importing}
            >
              Cancel
            </Button>
            <Button type='submit' size='sm' className='h-8 gap-1 text-xs' disabled={importing}>
              {importing && <Loader2 className='h-3 w-3 animate-spin' />}
              Import Details
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface FlightLegSectionProps {
  control: Control<FormValues>;
  legIndex: number;
  removeLeg: (index: number) => void;
  totalLegs: number;
}

function FlightLegSection({ control, legIndex, removeLeg, totalLegs }: FlightLegSectionProps) {
  const {
    fields: segmentFields,
    append: appendSegment,
    remove: removeSegment
  } = useFieldArray({
    control,
    name: `legs.${legIndex}.segments`
  });

  return (
    <div className='space-y-4 rounded-lg border border-border bg-muted/40 p-4 border-border bg-muted/40'>
      <div className='flex items-center justify-between border-b pb-2'>
        <span className='text-sm font-bold text-muted-foreground text-muted-foreground'>
          Flight Itinerary #{legIndex + 1}
        </span>
        <div className='flex items-center gap-2'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={() =>
              appendSegment({
                airline_code: '',
                flight_number: '',
                origin: '',
                destination: '',
                class: 'Economy (Y)',
                baggage: 'Checked: ADT 30 kg',
                departure_date: '',
                departure_time: '',
                departure_terminal: '1',
                arrival_date: '',
                arrival_time: '',
                arrival_terminal: '1',
                aircraft: 'Boeing 737-800',
                duration: 0,
                stoppage: 0,
                leg_group: String(legIndex),
                segment_key: String(segmentFields.length + 1)
              })
            }
            className='h-6 gap-1 border-chart-5/30 px-2 text-[10px] text-chart-5 hover:bg-chart-5/10 text-chart-5 hover:bg-chart-5/10'
          >
            <Plus className='h-3 w-3' /> Add Segment
          </Button>
          {totalLegs > 1 && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => removeLeg(legIndex)}
              className='h-6 w-6 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive hover:bg-destructive/10'
            >
              <Trash2 className='h-3.5 w-3.5' />
            </Button>
          )}
        </div>
      </div>

      <div className='space-y-4'>
        {segmentFields.map((field, segmentIndex) => (
          <div
            key={field.id}
            className='border-border relative space-y-3 rounded-lg border bg-card p-3 border-border bg-muted/40'
          >
            <div className='flex items-center justify-between'>
              <span className='text-xs font-semibold text-muted-foreground text-muted-foreground'>
                Segment #{segmentIndex + 1}
              </span>
              {segmentFields.length > 1 && (
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  onClick={() => removeSegment(segmentIndex)}
                  className='h-6 w-6 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive hover:bg-destructive/10'
                >
                  <Trash2 className='h-3.5 w-3.5' />
                </Button>
              )}
            </div>

            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6'>
              {/* Airline */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.airline_code`}
                render={({ field: selectField }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Airline *
                    </FormLabel>
                    <FormControl>
                      <SelectAirline
                        airline={selectField.value}
                        setAirline={selectField.onChange}
                        name='Airline'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Flight Number */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.flight_number`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Flight No *
                    </FormLabel>
                    <FormControl>
                      <Input placeholder='e.g. BG 347' className='h-[34px] text-xs' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Origin */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.origin`}
                render={({ field: airportField }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Origin *
                    </FormLabel>
                    <FormControl>
                      <SelectAirport
                        defaultValue={airportField.value}
                        onSelect={(airport) => airportField.onChange(airport.iata_code)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Destination */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.destination`}
                render={({ field: airportField }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Destination *
                    </FormLabel>
                    <FormControl>
                      <SelectAirport
                        defaultValue={airportField.value}
                        onSelect={(airport) => airportField.onChange(airport.iata_code)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Class */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.class`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Cabin Class *
                    </FormLabel>
                    <FormControl>
                      <Input className='h-[34px] text-xs' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Baggage */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.baggage`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Baggage *
                    </FormLabel>
                    <FormControl>
                      <Input className='h-[34px] text-xs' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Departure Date */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.departure_date`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Dep. Date *
                    </FormLabel>
                    <FormControl>
                      <Input type='date' className='h-[34px] px-2 text-xs' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Departure Time */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.departure_time`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Dep. Time *
                    </FormLabel>
                    <FormControl>
                      <Input type='time' className='h-[34px] px-2 text-xs' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Departure Terminal */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.departure_terminal`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Dep. Terminal
                    </FormLabel>
                    <FormControl>
                      <Input className='h-[34px] text-xs' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Arrival Date */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.arrival_date`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Arr. Date *
                    </FormLabel>
                    <FormControl>
                      <Input type='date' className='h-[34px] px-2 text-xs' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Arrival Time */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.arrival_time`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Arr. Time *
                    </FormLabel>
                    <FormControl>
                      <Input type='time' className='h-[34px] px-2 text-xs' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Arrival Terminal */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.arrival_terminal`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Arr. Terminal
                    </FormLabel>
                    <FormControl>
                      <Input className='h-[34px] text-xs' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Aircraft */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.aircraft`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Aircraft
                    </FormLabel>
                    <FormControl>
                      <Input className='h-[34px] text-xs' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Duration (mins) */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.duration`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Duration (mins)
                    </FormLabel>
                    <FormControl>
                      <Input type='number' className='h-[34px] text-xs' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Stoppages */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.stoppage`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Stoppages
                    </FormLabel>
                    <FormControl>
                      <Input type='number' className='h-[34px] text-xs' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Leg Group */}
              <FormField
                control={control}
                name={`legs.${legIndex}.segments.${segmentIndex}.leg_group`}
                render={({ field }) => (
                  <FormItem className='flex flex-col gap-1'>
                    <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                      Leg Group
                    </FormLabel>
                    <FormControl>
                      <Input
                        disabled
                        className='h-[34px] bg-muted/40 text-xs bg-muted/40'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const numberValue = (value: unknown) => Number(value) || 0;
const dateValue = (value: unknown) => String(value || '').split('T')[0];
const timeValue = (value: unknown) => String(value || '').slice(0, 5);

function normalizedFare(fare: Record<string, unknown> = {}) {
  return {
    base_fare: numberValue(fare.base_fare),
    total_tax: numberValue(fare.total_tax),
    total_discount: numberValue(fare.total_discount),
    total_convenience_fee: numberValue(fare.total_convenience_fee),
    vendor_tax: numberValue(fare.vendor_tax),
    vendor_discount: numberValue(fare.vendor_discount),
    vendor_convenience_fee: numberValue(fare.vendor_convenience_fee),
    vendor_extra_amount: numberValue(fare.vendor_extra_amount),
    final_payable_amount: numberValue(fare.final_payable_amount),
    ait: numberValue(fare.ait)
  };
}

function getInitialValues(prefill?: ManualBookingPrefill): FormValues {
  const defaultFlight = {
    airline_code: '',
    flight_number: '',
    origin: '',
    destination: '',
    class: 'Economy (Y)',
    baggage: 'Checked: ADT 30 kg',
    departure_date: '',
    departure_time: '',
    departure_terminal: '1',
    arrival_date: '',
    arrival_time: '',
    arrival_terminal: '1',
    aircraft: 'Boeing 737-800',
    duration: 0,
    stoppage: 0,
    leg_group: '0',
    segment_key: '1'
  };
  const defaultTraveler = {
    key: '0',
    type: 'ADT',
    reference: 'Mr',
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    date_of_birth: '',
    gender: 'Male',
    passport_number: '',
    passport_expiry_date: '',
    issuing_country: '',
    nationality: '',
    is_lead_passenger: true,
    ticket_number: '',
    ticket_status: 'ISSUED',
    fareV2: normalizedFare()
  };

  if (!prefill) {
    return {
      agency_id: '',
      api: 'SABRE',
      gds_pnr: '',
      airline_pnr: '',
      api_booking_id: '',
      status: 'booked',
      payment: 'unpaid',
      journey_type: 'One way',
      refundable: true,
      plating_carrier: '',
      fareV2: normalizedFare(),
      legs: [{ segments: [defaultFlight] }],
      travelers: [defaultTraveler]
    };
  }

  const groupedFlights = new Map<string, FormValues['legs'][number]['segments']>();
  (prefill.flights || []).forEach((flight, index) => {
    const group = String(flight.leg_group ?? '0');
    const segments = groupedFlights.get(group) || [];
    segments.push({
      airline_code: String(flight.airline_code || ''),
      flight_number: String(flight.flight_number || ''),
      origin: String(flight.origin || ''),
      destination: String(flight.destination || ''),
      class: String(flight.class || flight.cabin_class || 'Economy (Y)'),
      baggage: String(flight.baggage || ''),
      departure_date: dateValue(flight.departure_date),
      departure_time: timeValue(flight.departure_time),
      departure_terminal: String(flight.departure_terminal || ''),
      arrival_date: dateValue(flight.arrival_date),
      arrival_time: timeValue(flight.arrival_time),
      arrival_terminal: String(flight.arrival_terminal || ''),
      aircraft: String(flight.aircraft || ''),
      duration: numberValue(flight.duration),
      stoppage: numberValue(flight.stoppage),
      leg_group: group,
      segment_key: String(flight.segment_key || index + 1)
    });
    groupedFlights.set(group, segments);
  });

  const travelers = (prefill.travelers || []).map((traveler, index) => ({
    key: String(traveler.key ?? index),
    type: String(traveler.type || 'ADT'),
    reference: String(traveler.reference || traveler.title || 'Mr'),
    first_name: String(traveler.first_name || ''),
    last_name: String(traveler.last_name || ''),
    phone: String(traveler.phone || traveler.contact_number || ''),
    email: String(traveler.email || ''),
    date_of_birth: dateValue(traveler.date_of_birth),
    gender: String(traveler.gender || 'Male'),
    passport_number: String(traveler.passport_number || ''),
    passport_expiry_date: dateValue(traveler.passport_expiry_date),
    issuing_country: String(traveler.issuing_country || ''),
    nationality: String(traveler.nationality || ''),
    is_lead_passenger: traveler.is_lead_passenger ?? index === 0,
    ticket_number: String(traveler.ticket_number || ''),
    ticket_status: String(traveler.ticket_status || 'ISSUED'),
    fareV2: normalizedFare(traveler.fareV2 || traveler.fare || {})
  }));

  return {
    agency_id: String(prefill.agency_id),
    api: prefill.api,
    gds_pnr: '',
    airline_pnr: '',
    api_booking_id: '',
    status: 'booked',
    payment: 'unpaid',
    journey_type: prefill.journey_type || 'One way',
    refundable: prefill.refundable !== false,
    plating_carrier: prefill.plating_carrier || '',
    fareV2: normalizedFare(prefill.fareV2),
    legs: groupedFlights.size
      ? Array.from(groupedFlights.values()).map((segments) => ({ segments }))
      : [{ segments: [defaultFlight] }],
    travelers: travelers.length ? travelers : [defaultTraveler]
  };
}

export default function ManualBookingForm({
  flightAPIList,
  initialAgencies,
  initialPrefill,
  failedAttemptError
}: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [autoCalc, setAutoCalc] = useState(!initialPrefill);

  const form = useForm<FormValues>({
    resolver: zodResolver(manualBookingFormSchema),
    defaultValues: getInitialValues(initialPrefill)
  });

  const {
    fields: legFields,
    append: appendLeg,
    remove: removeLeg
  } = useFieldArray({
    control: form.control,
    name: 'legs'
  });

  const {
    fields: travelerFields,
    append: appendTraveler,
    remove: removeTraveler
  } = useFieldArray({
    control: form.control,
    name: 'travelers'
  });

  // Watch fields for automatic calculations
  const watchedTravelers = useWatch({
    control: form.control,
    name: 'travelers'
  });
  const watchedFareV2 = useWatch({
    control: form.control,
    name: 'fareV2'
  });

  // Trigger calculations when traveler fares change
  useEffect(() => {
    if (!watchedTravelers) return;

    // Calculate individual traveler final payable amounts dynamically
    watchedTravelers.forEach((traveler, index) => {
      const fare = traveler.fareV2 || {};
      const base = Number(fare.base_fare) || 0;
      const tax = Number(fare.total_tax) || 0;
      const fee = Number(fare.total_convenience_fee) || 0;
      const ait = Number(fare.ait) || 0;
      const discount = Number(fare.total_discount) || 0;
      const calculatedPayable = base + tax + fee + ait - discount;

      if (traveler.fareV2.final_payable_amount !== calculatedPayable) {
        form.setValue(`travelers.${index}.fareV2.final_payable_amount`, calculatedPayable, {
          shouldValidate: true
        });
      }
    });

    // Auto-calculate the total fare from all traveler fares
    if (autoCalc) {
      const totals = watchedTravelers.reduce(
        (acc, t) => {
          const fare = t.fareV2 || {};
          return {
            base_fare: acc.base_fare + (Number(fare.base_fare) || 0),
            total_tax: acc.total_tax + (Number(fare.total_tax) || 0),
            total_discount: acc.total_discount + (Number(fare.total_discount) || 0),
            total_convenience_fee:
              acc.total_convenience_fee + (Number(fare.total_convenience_fee) || 0),
            vendor_tax: acc.vendor_tax + (Number(fare.vendor_tax) || 0),
            vendor_discount: acc.vendor_discount + (Number(fare.vendor_discount) || 0),
            vendor_convenience_fee:
              acc.vendor_convenience_fee + (Number(fare.vendor_convenience_fee) || 0),
            ait: acc.ait + (Number(fare.ait) || 0)
          };
        },
        {
          base_fare: 0,
          total_tax: 0,
          total_discount: 0,
          total_convenience_fee: 0,
          vendor_tax: 0,
          vendor_discount: 0,
          vendor_convenience_fee: 0,
          ait: 0
        }
      );

      const final_payable =
        totals.base_fare +
        totals.total_tax +
        totals.total_convenience_fee +
        totals.ait -
        totals.total_discount;

      const nextFare = { ...totals, final_payable_amount: final_payable };
      const currentFare = form.getValues('fareV2');
      for (const key of Object.keys(nextFare) as (keyof typeof nextFare)[]) {
        if (Number(currentFare[key]) !== nextFare[key]) {
          form.setValue(`fareV2.${key}`, nextFare[key]);
        }
      }
    }
  }, [watchedTravelers, autoCalc, form]);

  // Handle manual calculations for the overall booking fare when not autoCalc
  useEffect(() => {
    if (autoCalc) return;
    const base = Number(watchedFareV2?.base_fare) || 0;
    const tax = Number(watchedFareV2?.total_tax) || 0;
    const fee = Number(watchedFareV2?.total_convenience_fee) || 0;
    const ait = Number(watchedFareV2?.ait) || 0;
    const discount = Number(watchedFareV2?.total_discount) || 0;
    const calculatedPayable = base + tax + fee + ait - discount;

    if (watchedFareV2?.final_payable_amount !== calculatedPayable) {
      form.setValue('fareV2.final_payable_amount', calculatedPayable);
    }
  }, [watchedFareV2, autoCalc, form]);

  const handlePnrImport = (pnrData: PnrImportData) => {
    try {
      const flightDetails = pnrData.flight_details || {};

      // 1. Map flights legs & segments
      const mappedLegs: FormValues['legs'] = [];
      const flightsList = flightDetails.flights || [];

      let segCount = 1;
      flightsList.forEach((flightGroup, legIdx) => {
        const options = flightGroup.options || [];
        const segments: FormValues['legs'][number]['segments'] = [];

        options.forEach((opt) => {
          const departure = opt.departure || {};
          const arrival = opt.arrival || {};
          const carrier = opt.carrier || {};

          let baggage = '';
          const availability = flightDetails.availability || [];
          for (const avail of availability) {
            const segmentsList = avail.segments || [];
            const matchingSeg = segmentsList.find(
              (s) => s.origin === departure.airport_code && s.destination === arrival.airport_code
            );
            if (matchingSeg && matchingSeg.passenger?.[0]) {
              const pInfo = matchingSeg.passenger[0];
              const count = pInfo.baggage_count || 0;
              const unit = pInfo.baggage_unit || 'kg';
              baggage = `Checked: ${count} ${unit}`;
              break;
            }
          }

          segments.push({
            airline_code: carrier.carrier_marketing_code || '',
            flight_number: `${carrier.carrier_marketing_code || ''} ${
              carrier.carrier_marketing_flight_number || ''
            }`.trim(),
            origin: departure.airport_code || '',
            destination: arrival.airport_code || '',
            class: `${carrier.cabin_class || ''} (${carrier.booking_class || ''})`,
            baggage: baggage,
            departure_date: departure.date || '',
            departure_time: departure.time ? departure.time.substring(0, 5) : '',
            departure_terminal: departure.terminal || '0',
            arrival_date: arrival.date || '',
            arrival_time: arrival.time ? arrival.time.substring(0, 5) : '',
            arrival_terminal: arrival.terminal || '0',
            aircraft: [carrier.carrier_aircraft_name, carrier.carrier_aircraft_code]
              .filter(Boolean)
              .join(' '),
            duration: Number(opt.elapsedTime) || 0,
            stoppage: 0,
            leg_group: String(legIdx),
            segment_key: String(segCount++)
          });
        });

        if (segments.length > 0) {
          mappedLegs.push({ segments });
        }
      });

      if (mappedLegs.length === 0) {
        mappedLegs.push({
          segments: [
            {
              airline_code: '',
              flight_number: '',
              origin: '',
              destination: '',
              class: '',
              baggage: '',
              departure_date: '',
              departure_time: '',
              departure_terminal: '',
              arrival_date: '',
              arrival_time: '',
              arrival_terminal: '',
              aircraft: '',
              duration: 0,
              stoppage: 0,
              leg_group: '0',
              segment_key: '1'
            }
          ]
        });
      }

      // 2. Map Travelers
      const passengersList = pnrData.passenger_data || [];
      const pnrPassengersFares = flightDetails.passengers || [];

      const mappedTravelers: FormValues['travelers'] = passengersList.map((traveler, idx) => {
        const typeFare = pnrPassengersFares.find((p) => p.type === traveler.type)?.fareV2 || {};

        return {
          key: String(traveler.key || idx),
          type: traveler.type || 'ADT',
          reference: traveler.reference || 'Mr',
          first_name: traveler.first_name || '',
          last_name: traveler.last_name || '',
          phone: traveler.phone || '',
          email: traveler.email || '',
          date_of_birth: traveler.date_of_birth || '',
          gender: traveler.gender || 'Male',
          passport_number: traveler.passport_number || '',
          passport_expiry_date: traveler.passport_expiry_date
            ? traveler.passport_expiry_date.split('T')[0]
            : '',
          issuing_country: String(traveler.issuing_country || '4'),
          nationality: String(traveler.nationality || '4'),
          is_lead_passenger: idx === 0,
          ticket_number: '',
          ticket_status: 'ISSUED',
          fareV2: {
            base_fare: Number(typeFare.base_fare) || 0,
            total_tax: Number(typeFare.total_tax) || 0,
            total_discount: Number(typeFare.total_discount) || 0,
            total_convenience_fee: Number(typeFare.total_convenience_fee) || 0,
            vendor_tax: Number(typeFare.vendor_tax) || 0,
            vendor_discount: Number(typeFare.vendor_discount) || 0,
            vendor_convenience_fee: Number(typeFare.vendor_convenience_fee) || 0,
            final_payable_amount: Number(typeFare.final_payable_amount) || 0,
            ait: Number(typeFare.ait) || 0
          }
        };
      });

      if (mappedTravelers.length === 0) {
        mappedTravelers.push({
          key: '0',
          type: 'ADT',
          reference: 'Mr',
          first_name: '',
          last_name: '',
          phone: '',
          email: '',
          date_of_birth: '',
          gender: 'Male',
          passport_number: '',
          passport_expiry_date: '',
          issuing_country: '',
          nationality: '',
          is_lead_passenger: true,
          ticket_number: '',
          ticket_status: '',
          fareV2: {
            base_fare: 0,
            total_tax: 0,
            total_discount: 0,
            total_convenience_fee: 0,
            vendor_tax: 0,
            vendor_discount: 0,
            vendor_convenience_fee: 0,
            final_payable_amount: 0,
            ait: 0
          }
        });
      }

      // 3. Map Root fareV2 details
      const rootFare = flightDetails.fareV2 || {};

      // 5. Reset Form State with all pre-filled information
      form.reset({
        agency_id: String(pnrData.agency_id || ''),
        api: flightDetails.api || 'SABRE',
        gds_pnr: pnrData.gds_pnr || '',
        airline_pnr: pnrData.airline_pnr || '',
        api_booking_id: pnrData?.api_booking_ref || '',
        status: pnrData.status || 'booked',
        payment: pnrData.status === 'issued' ? 'full' : 'unpaid',
        journey_type: flightDetails.journey_type || '',
        refundable: flightDetails.refundable !== false,
        plating_carrier: flightDetails.carrier_code || '',
        fareV2: {
          base_fare: Number(rootFare.base_fare) || 0,
          total_tax: Number(rootFare.total_tax) || 0,
          total_discount: Number(rootFare.total_discount) || 0,
          total_convenience_fee: Number(rootFare.total_convenience_fee) || 0,
          vendor_tax: Number(rootFare.vendor_tax) || 0,
          vendor_discount: Number(rootFare.vendor_discount) || 0,
          vendor_convenience_fee: Number(rootFare.vendor_convenience_fee) || 0,
          vendor_extra_amount: Number(rootFare.vendor_extra_amount) || 0,
          final_payable_amount: Number(rootFare.final_payable_amount) || 0,
          ait: Number(rootFare.ait) || 0
        },
        legs: mappedLegs,
        travelers: mappedTravelers
      });

      setAutoCalc(true);
    } catch (error) {
      console.error('Error parsing and mapping PNR details:', error);
      toast.error('Failed to parse imported PNR data.');
    }
  };

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    try {
      // 1. Flatten legs and segments into the flights array, computing leg_group, segment_key
      const flights: ManualBookingPrefill['flights'] = [];
      const leg_description: ManualBookingPrefill['leg_description'] = [];
      values.legs.forEach((leg, legIdx) => {
        const segments = leg.segments || [];
        if (segments.length === 0) return;

        // Add to leg descriptions
        const firstSeg = segments[0];
        const lastSeg = segments[segments.length - 1];
        leg_description.push({
          departureDate: firstSeg.departure_date,
          departureLocation: firstSeg.origin,
          arrivalLocation: lastSeg.destination
        });

        // Add each segment to flights
        segments.forEach((seg) => {
          const originalFlight = initialPrefill?.flights.find(
            (flight) => String(flight.segment_key) === String(seg.segment_key)
          );
          flights.push({
            ...originalFlight,
            ...seg,
            leg_group: String(legIdx),
            segment_key: String(seg.segment_key)
          });
        });
      });

      const travelerKeys = new Set(values.travelers.map((traveler) => String(traveler.key)));
      const segmentKeys = new Set(flights.map((flight) => String(flight.segment_key)));
      const ssr = (initialPrefill?.ssr || []).filter(
        (service) =>
          travelerKeys.has(String(service.passenger_key)) &&
          segmentKeys.has(String(service.segment_id))
      );

      // 2. Format request payload
      const payload = {
        ...(initialPrefill && {
          failed_attempt_id: initialPrefill.failed_attempt_id
        }),
        agency_id: Number(values.agency_id),
        api: values.api,
        gds_pnr: values.gds_pnr,
        airline_pnr: values.airline_pnr,
        api_booking_id: values.api_booking_id,
        status: values.status,
        payment: values.payment,
        journey_type: values.journey_type,
        refundable: values.refundable,
        plating_carrier: values.plating_carrier,
        fareV2: values.fareV2,
        flights,
        leg_description,
        travelers: values.travelers.map((traveler) => {
          const originalTraveler = initialPrefill?.travelers.find(
            (item) => String(item.key) === String(traveler.key)
          );
          return {
            ...originalTraveler,
            ...traveler,
            issuing_country: Number(traveler.issuing_country),
            nationality: Number(traveler.nationality)
          };
        }),
        ...(initialPrefill && { ssr })
      };

      const response = await CreateManualBooking(payload);

      if (response.success) {
        toast.success(response.message || 'Manual flight booking created successfully!');
        router.push(
          response.data?.id
            ? `/dashboard/flight-booking/${response.data.id}`
            : '/dashboard/flight-booking'
        );
        void invalidateBookingRecords(queryClient);
      } else {
        toast.error(response.message || 'Failed to create manual booking.');
      }
    } catch (error) {
      console.error(error);
      toast.error('An error occurred during submission.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4 text-xs'>
        {failedAttemptError && (
          <div className='rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive'>
            {failedAttemptError} Return to the failed bookings list and refresh it.
          </div>
        )}
        {initialPrefill && (
          <div className='rounded-lg border border-chart-3/40 bg-chart-3/10 p-4 text-sm text-foreground bg-chart-3/10 text-foreground'>
            Recovering failed attempt <strong>#{initialPrefill.failed_attempt_id}</strong>. Review
            fare, availability, traveler documents, and selected services before saving. Agency and
            provider are locked to the archived attempt.
          </div>
        )}
        {/* Top bar */}
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <div>
              <h1 className='text-lg font-bold tracking-tight text-muted-foreground dark:text-white'>
                Flight Manual Booking
              </h1>
            </div>
          </div>
          <div className='flex items-center gap-2'>
            {!initialPrefill && !failedAttemptError && (
              <PnrImportModal
                onImport={handlePnrImport}
                initialAgencies={initialAgencies}
                flightAPIList={flightAPIList}
              />
            )}
            <Button
              type='submit'
              disabled={loading || !!failedAttemptError}
              className='h-8 gap-1.5 text-xs font-semibold'
            >
              {loading ? (
                <Loader2 className='h-3.5 w-3.5 animate-spin' />
              ) : (
                <Save className='h-3.5 w-3.5' />
              )}
              Save Booking
            </Button>
          </div>
        </div>

        {!!initialPrefill?.ssr?.length && (
          <Card className='border-primary/30 shadow-sm'>
            <CardHeader className='px-4 py-2.5'>
              <CardTitle className='text-sm'>Saved selected services</CardTitle>
            </CardHeader>
            <CardContent className='space-y-2 px-4 text-xs'>
              {initialPrefill.ssr.map((service, index) => (
                <div
                  key={`${service.passenger_key}-${service.segment_id}-${index}`}
                  className='flex flex-wrap justify-between gap-2 rounded-md border p-2.5'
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
              <p className='text-muted-foreground'>
                Services are submitted only while their saved passenger and segment keys still
                exist.
              </p>
            </CardContent>
          </Card>
        )}

        <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
          {/* Main forms container */}
          <div className='space-y-4 lg:col-span-3'>
            {/* 1. General & Agency Info */}
            <Card className='border-border shadow-sm border-border'>
              <CardHeader className='bg-muted/40 px-4 py-2.5 bg-muted/40'>
                <CardTitle className='flex items-center gap-1.5 text-sm font-semibold'>
                  <CreditCard className='h-4 w-4 text-primary' />
                  Booking & Agency Information
                </CardTitle>
              </CardHeader>
              <CardContent className='grid grid-cols-1 gap-3 px-4 sm:grid-cols-2 md:grid-cols-3'>
                {/* Agency Selection */}
                <FormField
                  control={form.control}
                  name='agency_id'
                  render={({ field }) => (
                    <FormItem className='flex flex-col gap-1'>
                      <FormLabel className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
                        Agency *
                      </FormLabel>
                      <FormControl>
                        {initialPrefill ? (
                          <Input
                            value={`Agency #${field.value}`}
                            disabled
                            className='h-[38px] text-xs'
                          />
                        ) : (
                          <PaginatedAgencySelect
                            value={field.value}
                            onChange={field.onChange}
                            initialAgencies={initialAgencies}
                          />
                        )}
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* API Provider */}
                <FormField
                  control={form.control}
                  name='api'
                  render={({ field }) => (
                    <FormItem className='flex flex-col gap-1'>
                      <FormLabel className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
                        API Provider *
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        disabled={!!initialPrefill}
                      >
                        <FormControl>
                          <SelectTrigger className='h-[38px] text-xs'>
                            <SelectValue placeholder='Select API' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {flightAPIList.map((api) => (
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

                {/* Plating Carrier */}
                <FormField
                  control={form.control}
                  name='plating_carrier'
                  render={({ field: selectField }) => (
                    <FormItem className='flex flex-col gap-1'>
                      <FormLabel className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
                        Plating Carrier *
                      </FormLabel>
                      <FormControl>
                        <SelectAirline
                          airline={selectField.value}
                          setAirline={selectField.onChange}
                          name='Plating Carrier'
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Journey Type */}
                <FormField
                  control={form.control}
                  name='journey_type'
                  render={({ field }) => (
                    <FormItem className='flex flex-col gap-1'>
                      <FormLabel className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
                        Journey Type *
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className='h-[38px] text-xs'>
                            <SelectValue placeholder='Select type' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='One way'>One Way</SelectItem>
                          <SelectItem value='Round Trip'>Round Trip</SelectItem>
                          <SelectItem value='Multi City'>Multi City</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Refundable */}
                <FormField
                  control={form.control}
                  name='refundable'
                  render={({ field }) => (
                    <FormItem className='flex flex-col gap-1'>
                      <FormLabel className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
                        Refundability
                      </FormLabel>
                      <Select
                        onValueChange={(val) => field.onChange(val === 'true')}
                        defaultValue={field.value ? 'true' : 'false'}
                      >
                        <FormControl>
                          <SelectTrigger className='h-[38px] text-xs'>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='true'>Refundable</SelectItem>
                          <SelectItem value='false'>Non-Refundable</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* GDS PNR */}
                <FormField
                  control={form.control}
                  name='gds_pnr'
                  render={({ field }) => (
                    <FormItem className='flex flex-col gap-1'>
                      <FormLabel className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
                        GDS PNR *
                      </FormLabel>
                      <FormControl>
                        <Input placeholder='e.g. ABC124' className='h-[38px] text-xs' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Airline PNR */}
                <FormField
                  control={form.control}
                  name='airline_pnr'
                  render={({ field }) => (
                    <FormItem className='flex flex-col gap-1'>
                      <FormLabel className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
                        Airline PNR
                      </FormLabel>
                      <FormControl>
                        <Input placeholder='e.g. BG789' className='h-[38px] text-xs' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* API Booking ID */}
                <FormField
                  control={form.control}
                  name='api_booking_id'
                  render={({ field }) => (
                    <FormItem className='flex flex-col gap-1'>
                      <FormLabel className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
                        API Booking ID
                      </FormLabel>
                      <FormControl>
                        <Input placeholder='e.g. ABC124' className='h-[38px] text-xs' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Booking Status */}
                <FormField
                  control={form.control}
                  name='status'
                  render={({ field }) => (
                    <FormItem className='flex flex-col gap-1'>
                      <FormLabel className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
                        Booking Status *
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className='h-[38px] text-xs'>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='booked'>Booked</SelectItem>
                          <SelectItem value='issued'>Issued</SelectItem>
                          <SelectItem value='processing'>Processing</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Payment Status */}
                <FormField
                  control={form.control}
                  name='payment'
                  render={({ field }) => (
                    <FormItem className='flex flex-col gap-1'>
                      <FormLabel className='text-[11px] font-semibold text-muted-foreground text-muted-foreground'>
                        Payment Status *
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className='h-[38px] text-xs'>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='unpaid'>Unpaid</SelectItem>
                          <SelectItem value='full'>Full Paid</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* 2. Flight Segments */}
            <Card className='border-border shadow-sm border-border'>
              <CardHeader className='flex flex-row items-center justify-between bg-muted/40 px-4 py-2.5 bg-muted/40'>
                <CardTitle className='flex items-center gap-1.5 text-sm font-semibold'>
                  <Plane className='h-4 w-4 text-chart-5' />
                  Flight Segments
                </CardTitle>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={() =>
                    appendLeg({
                      segments: [
                        {
                          airline_code: '',
                          flight_number: '',
                          origin: '',
                          destination: '',
                          class: 'Economy (Y)',
                          baggage: 'Checked: ADT 30 kg',
                          departure_date: '',
                          departure_time: '',
                          departure_terminal: '1',
                          arrival_date: '',
                          arrival_time: '',
                          arrival_terminal: '1',
                          aircraft: 'Boeing 737-800',
                          duration: 0,
                          stoppage: 0,
                          leg_group: String(legFields.length),
                          segment_key: '1'
                        }
                      ]
                    })
                  }
                  className='h-7 gap-1 border-chart-5/30 px-2 text-[11px] text-chart-5 hover:bg-chart-5/10 text-chart-5 hover:bg-chart-5/10'
                >
                  <Plus className='h-3 w-3' /> Add Flight (Leg)
                </Button>
              </CardHeader>
              <CardContent className='space-y-4 px-4'>
                {legFields.map((field, index) => (
                  <FlightLegSection
                    key={field.id}
                    control={form.control}
                    legIndex={index}
                    removeLeg={removeLeg}
                    totalLegs={legFields.length}
                  />
                ))}
              </CardContent>
            </Card>

            {/* 3. Travelers */}
            <Card className='border-border shadow-sm border-border'>
              <CardHeader className='flex flex-row items-center justify-between bg-muted/40 px-4 py-2.5 bg-muted/40'>
                <CardTitle className='flex items-center gap-1.5 text-sm font-semibold'>
                  <User className='h-4 w-4 text-chart-2' />
                  Traveler Details
                </CardTitle>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={() =>
                    appendTraveler({
                      key: `${travelerFields.length}`,
                      type: 'ADT',
                      reference: 'Mr',
                      first_name: '',
                      last_name: '',
                      phone: '',
                      email: '',
                      date_of_birth: '',
                      gender: 'Male',
                      passport_number: '',
                      passport_expiry_date: '',
                      issuing_country: '',
                      nationality: '',
                      is_lead_passenger: false,
                      ticket_number: '',
                      ticket_status: 'ISSUED',
                      fareV2: {
                        base_fare: 0,
                        total_tax: 0,
                        total_discount: 0,
                        total_convenience_fee: 0,
                        vendor_tax: 0,
                        vendor_discount: 0,
                        vendor_convenience_fee: 0,
                        final_payable_amount: 0,
                        ait: 0
                      }
                    })
                  }
                  className='h-7 gap-1 border-chart-2/30 px-2 text-[11px] text-chart-2 hover:bg-chart-2/10 text-chart-2 hover:bg-chart-2/10'
                >
                  <Plus className='h-3 w-3' /> Add Traveler
                </Button>
              </CardHeader>
              <CardContent className='space-y-4 px-4'>
                {travelerFields.map((field, index) => (
                  <div
                    key={field.id}
                    className='border-border space-y-3 rounded-lg border bg-muted/40 p-3 border-border bg-muted/40'
                  >
                    <div className='border-border flex items-center justify-between border-b pb-2 border-border'>
                      <div className='flex items-center gap-2'>
                        <span className='text-xs font-semibold text-muted-foreground text-muted-foreground'>
                          Traveler #{index + 1}
                        </span>
                        <FormField
                          control={form.control}
                          name={`travelers.${index}.is_lead_passenger`}
                          render={({ field }) => (
                            <FormItem className='flex items-center gap-1.5 space-y-0'>
                              <FormControl>
                                <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                              <FormLabel className='cursor-pointer text-[10px] font-medium text-muted-foreground'>
                                Lead Passenger
                              </FormLabel>
                            </FormItem>
                          )}
                        />
                      </div>
                      {travelerFields.length > 1 && (
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          onClick={() => removeTraveler(index)}
                          className='h-6 w-6 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive hover:bg-destructive/10'
                        >
                          <Trash2 className='h-3.5 w-3.5' />
                        </Button>
                      )}
                    </div>

                    {/* Traveler basic info */}
                    <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5'>
                      {/* Type */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.type`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Pax Type *
                            </FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className='h-[34px] text-xs'>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value='ADT'>Adult</SelectItem>
                                <SelectItem value='CNN'>Child</SelectItem>
                                <SelectItem value='INF'>Infant</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Reference / Title */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.reference`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Title *
                            </FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className='h-[34px] text-xs'>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value='Mr'>Mr</SelectItem>
                                <SelectItem value='Mrs'>Mrs</SelectItem>
                                <SelectItem value='Ms'>Ms</SelectItem>
                                <SelectItem value='Miss'>Miss</SelectItem>
                                <SelectItem value='Mstr'>Mstr</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* First Name */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.first_name`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              First Name *
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder='First Name'
                                className='h-[34px] text-xs'
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Last Name */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.last_name`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Last Name *
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder='Last Name'
                                className='h-[34px] text-xs'
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Gender */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.gender`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Gender *
                            </FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className='h-[34px] text-xs'>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value='Male'>Male</SelectItem>
                                <SelectItem value='Female'>Female</SelectItem>
                                <SelectItem value='Other'>Other</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* DOB */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.date_of_birth`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Date of Birth *
                            </FormLabel>
                            <FormControl>
                              <Input type='date' className='h-[34px] px-2 text-xs' {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Phone */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.phone`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Phone
                            </FormLabel>
                            <FormControl>
                              <Input placeholder='Phone' className='h-[34px] text-xs' {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Email */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.email`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Email
                            </FormLabel>
                            <FormControl>
                              <Input placeholder='Email' className='h-[34px] text-xs' {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Passport Number */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.passport_number`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Passport No
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder='Passport No'
                                className='h-[34px] text-xs'
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Passport Expiry */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.passport_expiry_date`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Passport Expiry
                            </FormLabel>
                            <FormControl>
                              <Input type='date' className='h-[34px] px-2 text-xs' {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Issuing Country */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.issuing_country`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Issuing Country *
                            </FormLabel>
                            <FormControl>
                              <SelectCountry value={field.value} setValue={field.onChange} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Nationality */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.nationality`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Nationality *
                            </FormLabel>
                            <FormControl>
                              <SelectCountry value={field.value} setValue={field.onChange} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Ticket Number */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.ticket_number`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Ticket No
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder='Ticket No'
                                className='h-[34px] text-xs'
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Ticket Status */}
                      <FormField
                        control={form.control}
                        name={`travelers.${index}.ticket_status`}
                        render={({ field }) => (
                          <FormItem className='flex flex-col gap-1'>
                            <FormLabel className='text-[10px] font-semibold text-muted-foreground'>
                              Ticket Status
                            </FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className='h-[34px] text-xs'>
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value='ISSUED'>ISSUED</SelectItem>
                                <SelectItem value='HOLD'>HOLD</SelectItem>
                                <SelectItem value='VOID'>VOID</SelectItem>
                                <SelectItem value='REFUNDED'>REFUNDED</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Separator className='my-2' />

                    {/* Traveler Fare breakdown */}
                    <div className='space-y-2'>
                      <span className='text-[10px] font-semibold text-chart-2 text-chart-2'>
                        Traveler Fare (BDT)
                      </span>
                      <div className='grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-9'>
                        <FormField
                          control={form.control}
                          name={`travelers.${index}.fareV2.base_fare`}
                          render={({ field }) => (
                            <FormItem className='flex flex-col gap-1'>
                              <FormLabel className='text-[9px] text-muted-foreground'>
                                Base Fare
                              </FormLabel>
                              <FormControl>
                                <Input type='number' className='h-[30px] text-xs' {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`travelers.${index}.fareV2.total_tax`}
                          render={({ field }) => (
                            <FormItem className='flex flex-col gap-1'>
                              <FormLabel className='text-[9px] text-muted-foreground'>
                                Tax
                              </FormLabel>
                              <FormControl>
                                <Input type='number' className='h-[30px] text-xs' {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`travelers.${index}.fareV2.total_discount`}
                          render={({ field }) => (
                            <FormItem className='flex flex-col gap-1'>
                              <FormLabel className='text-[9px] text-muted-foreground'>
                                Discount
                              </FormLabel>
                              <FormControl>
                                <Input type='number' className='h-[30px] text-xs' {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`travelers.${index}.fareV2.total_convenience_fee`}
                          render={({ field }) => (
                            <FormItem className='flex flex-col gap-1'>
                              <FormLabel className='text-[9px] text-muted-foreground'>
                                Conv. Fee
                              </FormLabel>
                              <FormControl>
                                <Input type='number' className='h-[30px] text-xs' {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`travelers.${index}.fareV2.vendor_tax`}
                          render={({ field }) => (
                            <FormItem className='flex flex-col gap-1'>
                              <FormLabel className='text-[9px] text-muted-foreground'>
                                Vendor Tax
                              </FormLabel>
                              <FormControl>
                                <Input type='number' className='h-[30px] text-xs' {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`travelers.${index}.fareV2.vendor_discount`}
                          render={({ field }) => (
                            <FormItem className='flex flex-col gap-1'>
                              <FormLabel className='text-[9px] text-muted-foreground'>
                                Vendor Disc
                              </FormLabel>
                              <FormControl>
                                <Input type='number' className='h-[30px] text-xs' {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`travelers.${index}.fareV2.vendor_convenience_fee`}
                          render={({ field }) => (
                            <FormItem className='flex flex-col gap-1'>
                              <FormLabel className='text-[9px] text-muted-foreground'>
                                Vendor Fee
                              </FormLabel>
                              <FormControl>
                                <Input type='number' className='h-[30px] text-xs' {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name={`travelers.${index}.fareV2.ait`}
                          render={({ field }) => (
                            <FormItem className='flex flex-col gap-1'>
                              <FormLabel className='text-[9px] text-muted-foreground'>
                                AIT
                              </FormLabel>
                              <FormControl>
                                <Input type='number' className='h-[30px] text-xs' {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className='flex flex-col gap-1'>
                          <span className='text-[9px] font-semibold text-chart-2 text-chart-2'>
                            Final Payable
                          </span>
                          <div className='border-chart-2/30 text-chart-2 flex h-[30px] items-center rounded-md border border-chart-2/30 bg-chart-2/10 px-2 text-xs font-bold bg-chart-2/10 text-chart-2'>
                            {watchedTravelers?.[index]?.fareV2?.final_payable_amount || 0}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Sticky calculation / Summary sidebar */}
          <div className='space-y-4 lg:col-span-1'>
            <Card className='sticky top-4 border-border bg-muted/40 shadow-sm border-border bg-muted/40'>
              <CardHeader className='bg-muted/40 px-4 py-2.5 bg-muted/40'>
                <CardTitle className='flex items-center justify-between gap-1.5 text-sm font-semibold'>
                  <span>Fare Summary</span>
                  <div className='flex items-center gap-1.5'>
                    <Checkbox
                      id='auto-calc'
                      checked={autoCalc}
                      onCheckedChange={(checked) => setAutoCalc(checked === true)}
                    />
                    <label
                      htmlFor='auto-calc'
                      className='cursor-pointer select-none text-[10px] font-normal text-muted-foreground text-muted-foreground'
                    >
                      Auto-sum
                    </label>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3 p-4'>
                {/* Base Fare */}
                <FormField
                  control={form.control}
                  name='fareV2.base_fare'
                  render={({ field }) => (
                    <FormItem className='flex items-center justify-between gap-2 space-y-0'>
                      <FormLabel className='text-[11px] font-medium text-muted-foreground'>
                        Base Fare
                      </FormLabel>
                      <FormControl className='max-w-[120px]'>
                        <Input
                          type='number'
                          disabled={autoCalc}
                          className='h-7 text-right text-xs font-medium'
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {/* Total Tax */}
                <FormField
                  control={form.control}
                  name='fareV2.total_tax'
                  render={({ field }) => (
                    <FormItem className='flex items-center justify-between gap-2 space-y-0'>
                      <FormLabel className='text-[11px] font-medium text-muted-foreground'>
                        Total Tax
                      </FormLabel>
                      <FormControl className='max-w-[120px]'>
                        <Input
                          type='number'
                          disabled={autoCalc}
                          className='h-7 text-right text-xs font-medium'
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {/* Total Convenience Fee */}
                <FormField
                  control={form.control}
                  name='fareV2.total_convenience_fee'
                  render={({ field }) => (
                    <FormItem className='flex items-center justify-between gap-2 space-y-0'>
                      <FormLabel className='text-[11px] font-medium text-muted-foreground'>
                        Conv. Fee
                      </FormLabel>
                      <FormControl className='max-w-[120px]'>
                        <Input
                          type='number'
                          disabled={autoCalc}
                          className='h-7 text-right text-xs font-medium'
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {/* AIT */}
                <FormField
                  control={form.control}
                  name='fareV2.ait'
                  render={({ field }) => (
                    <FormItem className='flex items-center justify-between gap-2 space-y-0'>
                      <FormLabel className='text-[11px] font-medium text-muted-foreground'>
                        AIT
                      </FormLabel>
                      <FormControl className='max-w-[120px]'>
                        <Input
                          type='number'
                          disabled={autoCalc}
                          className='h-7 text-right text-xs font-medium'
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                {/* Total Discount */}
                <FormField
                  control={form.control}
                  name='fareV2.total_discount'
                  render={({ field }) => (
                    <FormItem className='flex items-center justify-between gap-2 space-y-0'>
                      <FormLabel className='text-[11px] font-medium text-destructive'>
                        Total Discount
                      </FormLabel>
                      <FormControl className='max-w-[120px]'>
                        <Input
                          type='number'
                          disabled={autoCalc}
                          className='h-7 text-right text-xs font-medium text-destructive text-destructive'
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <Separator className='my-2' />

                {/* Vendor details */}
                <div className='space-y-2'>
                  <span className='text-[10px] font-semibold text-muted-foreground'>
                    VENDOR DETAILS
                  </span>

                  <FormField
                    control={form.control}
                    name='fareV2.vendor_tax'
                    render={({ field }) => (
                      <FormItem className='flex items-center justify-between gap-2 space-y-0'>
                        <FormLabel className='text-[11px] font-medium text-muted-foreground'>
                          Vendor Tax
                        </FormLabel>
                        <FormControl className='max-w-[120px]'>
                          <Input
                            type='number'
                            disabled={autoCalc}
                            className='h-7 text-right text-xs'
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='fareV2.vendor_discount'
                    render={({ field }) => (
                      <FormItem className='flex items-center justify-between gap-2 space-y-0'>
                        <FormLabel className='text-[11px] font-medium text-muted-foreground'>
                          Vendor Disc
                        </FormLabel>
                        <FormControl className='max-w-[120px]'>
                          <Input
                            type='number'
                            disabled={autoCalc}
                            className='h-7 text-right text-xs'
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='fareV2.vendor_convenience_fee'
                    render={({ field }) => (
                      <FormItem className='flex items-center justify-between gap-2 space-y-0'>
                        <FormLabel className='text-[11px] font-medium text-muted-foreground'>
                          Vendor Fee
                        </FormLabel>
                        <FormControl className='max-w-[120px]'>
                          <Input
                            type='number'
                            disabled={autoCalc}
                            className='h-7 text-right text-xs'
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {/* Vendor Extra Amount */}
                  <FormField
                    control={form.control}
                    name='fareV2.vendor_extra_amount'
                    render={({ field }) => (
                      <FormItem className='flex items-center justify-between gap-2 space-y-0'>
                        <FormLabel className='text-[11px] font-medium text-muted-foreground'>
                          Extra Amount
                        </FormLabel>
                        <FormControl className='max-w-[120px]'>
                          <Input type='number' className='h-7 text-right text-xs' {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <Separator className='my-2' />

                {/* Final Payable */}
                <div className='flex items-center justify-between rounded-lg border border-border bg-card p-2.5 border-border bg-muted/40'>
                  <span className='text-xs font-bold text-primary text-primary'>Grand Total</span>
                  <span className='text-sm font-extrabold text-primary text-primary'>
                    BDT {watchedFareV2?.final_payable_amount}
                  </span>
                </div>

                {/* Submit button inside sidebar */}
                <Button
                  type='submit'
                  disabled={loading}
                  className='mt-2 h-9 w-full text-xs font-bold'
                >
                  {loading ? (
                    <span className='flex items-center gap-1'>
                      <Loader2 className='h-3.5 w-3.5 animate-spin' /> Submitting...
                    </span>
                  ) : (
                    <span className='flex items-center gap-1'>
                      <Save className='h-3.5 w-3.5' /> Save Manual Booking
                    </span>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </Form>
  );
}
