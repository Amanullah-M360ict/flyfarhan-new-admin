export interface TB2BFlightBooking {
  booking_id: number;
  agency_name: null;
  agency_info: AgencyInfo;
  created_by: string;
  created_at: string;
  flyhub_booking_id: null;
  pnr_code: string;
  change_status: string;
  airline_pnr: string;
  cancel_requested: boolean;
  assigned_to: string;
  assigned_to_name: string;
  total_passenger: number;
  booking_created_at: string;
  booking_status: string;
  ticket_issue_last_time: Date;
  base_fare: string;
  total_tax: string;
  travelers: {
    first_name: string;
    last_name: string;
    reference: string;
  }[];
  pricing: {
    base_fare: number;
    total_tax: number;
    total_discount: number;
    total_convenience_fee: number;
    vendor_tax: number;
    vendor_discount: number;
    vendor_convenience_fee: number;
    vendor_extra_amount: number;
    payable_amount: number;
    final_payable_amount: number;
    vendor_amount: number;
  };

  payable_amount: string;
  journey_type: string;
  api:
    | 'SABRE'
    | 'TRAVELPORT'
    | 'VERTEIL'
    | 'BDFARE'
    | 'NZTRIP'
    | 'AIR ARABIA'
    | 'AIR ARABIA (AE)'
    | 'SABRE-NDC';
  route: string;
  segments: B2BFlightBookingSegment[];
}

export interface AgencyInfo {
  id: number;
  name: string;
  phone: string;
  email: string;
  logo: string;
}

export interface B2BFlightBookingSegment {
  airline: string;
  departure_date: string;
  airline_code: string;
  airline_logo: string;
  departure_time: string;
}

// single booking details

// view booking
export type TB2BFlightBookingDetails = {
  booking_id: number;
  dynamic_fare_rules?: string | null;
  moduleName: string;
  change_status: string;
  issue_before_text: string;
  agency_id: number;
  created_by: string;
  agency_name: string;
  cancel_requested: boolean;
  issued_at: string;
  pnr_code: string;
  refundable: boolean;
  status: string;
  airline_pnr: string;
  api_booking_id: string;
  total_passenger: number;
  id: number;
  downloadOption: string;
  created_at: string;
  booking_status: string;
  ticket_issue_last_time: string;
  payable_amount: string;
  ticket_price: string;
  base_fare: string;
  total_tax: string;
  discount: string;
  journey_type: string;
  route: string;
  remarks: null;
  api: string;
  segment: Segment[];
  traveler: Traveler[];
  trackings: Tracking[];
  invoices: TBookingInvoice[];
  pricing: TPricing;
  agency_info: AgencyInfo;
  ssr: SSRInfo[];
};
type SSRInfo = {
  id: number;
  title: string;
  first_name: string;
  last_name: string;
  description: string;
  amount: string;
  origin: string;
  destination: string;
};
export interface TBookingInvoice {
  id: number;
  status: number;
  agency_id: number;
  ref_id: number;
  description: string;
  invoice_number: string;
  created_at: string;
  created_by: null;
  total_amount: string;
  ref_type: string;
  amount_paid: string;
  amount_refunded: string;
  due: string;
  payments: Payment[];
}

export interface Payment {
  id: number;
  agency_id: number;
  type: string;
  amount: number;
  date: string;
  created_by: null;
  details: string;
  ref: string;
}
export interface AgencyInfo {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  logo: string;
}

type TPricing = {
  ait: number;
  base_fare: number;
  final_payable_amount: number;
  payable_amount: number;
  final_payable_amoun: number;
  total_convenience_fee: number;
  total_discount: number;
  total_tax: number;
  vendor_ssr: number;
  vendor_amount: number;
  vendor_convenience_fee: number;
  vendor_discount: number;
  vendor_extra_amount: number;
  vendor_tax: number;
};
export interface Tracking {
  message: string;
  created_at: string;
  action_taker_name: string;
  action_taker_type: string;
}

export interface Segment {
  leg_group?: string | number;
  aircraft?: string;
  id: number;
  flight_booking_id: number;
  flight_number: string;
  airline: string;
  airline_code: string;
  airline_logo: string;
  origin: string;
  destination: string;
  class: string;
  baggage: string;
  departure_date: string;
  arrival_date: string;
  departure_time: string;
  arrival_time: string;
  stoppage: number;
  duration: number;
}

export interface Traveler {
  id: number;
  reference: string;
  first_name: string;
  last_name: string;
  title: string;
  type: string;
  baggage_description: string;
  date_of_birth: string;
  gender: string;
  contact_number: string;
  email: string;
  passport_number: string;
  passport_expiry_date: string;
  ticket_number: string;
  ticket_status: string;
  ticket_issued_at: string;
  refund_amount: null;
  flight_booking_id: number;
  fare: Fare;
  passport_copy: string;
  visa_copy: string;
  nationality: string;
  issuing_country: string;
  frequent_flyer_airline: string;
  frequent_flyer_number: string;
  status_change_req: StatusChangeReq;
}

export interface Fare {
  payable: number;
  discount: number;
  base_fare: number;
  total_tax: number;
  total_price: number;
  convenience_fee: number;
  ait: number;
  vendor_total: number;
}

export interface StatusChangeReq {
  id: number;
  status: string;
  request_type: string;
  client_note: string;
  admin_note: string;
  reject_reason: null;
  started_at: string;
  completed_at: string;
  reissue_date: string;
  client_accepts: boolean;
  client_accepts_last_time: string;
  charges: Charges;
}

export interface Charges {
  payable: number;
  used_fare: number;
  penalty_charge: number;
  service_charge: number;
  original_amount: number;
  fare_diff_charge: number;
}

// update flight booking

export interface FailedBookingListItem {
  id: number;
  portal_type: 'b2b';
  original_booking_id: number;
  agency_id: number;
  agency_name: string | null;
  created_by: number;
  search_id: string;
  flight_id: string;
  api: string;
  booking_created_at: string;
  failed_at: string;
  expires_at: string;
  failure_reason: string;
  description?: string | null;
  failure_code: string | null;
  outcome_confirmed: boolean;
  manual_booking_id: number | null;
  route: string | null;
  final_payable_amount: string | null;
}

export interface ManualBookingPrefill {
  failed_attempt_id: number;
  agency_id: number;
  api: string;
  fareV2: Record<string, number | undefined>;
  journey_type: string;
  refundable: boolean;
  plating_carrier?: string;
  leg_description: Array<{
    departureDate?: string;
    departureLocation: string;
    arrivalLocation: string;
  }>;
  flights: Array<Record<string, unknown> & { segment_key: string }>;
  travelers: ManualBookingTraveler[];
  ssr?: Array<{
    passenger_key: number;
    leg_id?: string;
    segment_id: string;
    code: string;
    type: 'meal' | 'baggage' | 'service' | 'seat' | 'bundle';
    price: number;
    desc: string;
  }>;
}

export interface FailedBookingDetail extends Omit<
  FailedBookingListItem,
  'agency_name' | 'route' | 'final_payable_amount'
> {
  user_id: null;
  revalidated_flight_id: string | null;
  api_search_id: string | null;
  api_session_id: string | null;
  request_id: string | null;
  request_snapshot: Record<string, unknown>;
  itinerary_snapshot: Record<string, unknown>;
  booking_snapshot: Record<string, unknown>;
  manual_booking_prefill: ManualBookingPrefill;
}

export interface FailedBookingFilters {
  page?: number;
  limit?: number;
  agency_id?: string;
  api?: string;
  search_id?: string;
  flight_id?: string;
  recovered?: string;
}

// ─── Types ──────────────────────────────────────────────────────────────────

export interface FareReloadPassengerFare {
  base_fare: number;
  total_tax: number;
  discount: number;
  convenience_fee: number;
  ait: number;
  total_price: number;
  vendor_total: number;
  payable: number;
}

export interface FareReloadPassenger {
  id: number;
  oldFare: FareReloadPassengerFare;
  newFare: FareReloadPassengerFare;
}

export interface FareReloadPricing {
  base_fare: number;
  total_tax: number;
  total_discount: number;
  total_convenience_fee: number;
  vendor_tax: number;
  vendor_discount: number;
  vendor_convenience_fee: number;
  vendor_extra_amount: number;
  ait: number;
  vendor_ssr: number;
  ssr_amount: number;
  payable_amount: number;
  final_payable_amount: number;
  vendor_amount: number;
  metrix_commission: number;
}

export interface FareReloadResult {
  booking_id: number;
  previous_total: number;
  previous_pricing: FareReloadPricing;
  provider_total: { base: number; tax: number; discount: number };
  provider_currency: string;
  total: number;
  due: number;
  pricing: FareReloadPricing;
  passengers: FareReloadPassenger[];
}

// ─── Action ─────────────────────────────────────────────────────────────────

export interface ManualBookingTraveler extends Record<string, unknown> {
  key: string;
  type?: string;
  reference?: string;
  title?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  contact_number?: string;
  email?: string;
  date_of_birth?: string;
  gender?: string;
  passport_number?: string;
  passport_expiry_date?: string;
  issuing_country?: string | number;
  nationality?: string | number;
  is_lead_passenger?: boolean;
  ticket_number?: string;
  ticket_status?: string;
  fareV2?: Record<string, unknown>;
  fare?: Record<string, unknown>;
}
export interface PnrImportData {
  agency_id?: number | string;
  gds_pnr?: string;
  airline_pnr?: string;
  api_booking_ref?: string;
  status?: 'booked' | 'processing' | 'issued';
  passenger_data?: ManualBookingTraveler[];
  flight_details?: {
    api?: string;
    journey_type?: string;
    refundable?: boolean;
    carrier_code?: string;
    fareV2?: Record<string, unknown>;
    passengers?: { type?: string; fareV2?: Record<string, unknown> }[];
    flights?: {
      options?: {
        departure?: PnrLocation;
        arrival?: PnrLocation;
        elapsedTime?: number | string;
        carrier?: {
          carrier_marketing_code?: string;
          carrier_marketing_flight_number?: string | number;
          cabin_class?: string;
          booking_class?: string;
          carrier_aircraft_name?: string;
          carrier_aircraft_code?: string;
        };
      }[];
    }[];
    availability?: {
      segments?: {
        origin?: string;
        destination?: string;
        passenger?: { baggage_count?: string | number; baggage_unit?: string }[];
      }[];
    }[];
  };
}
interface PnrLocation {
  airport_code?: string;
  date?: string;
  time?: string;
  terminal?: string;
}
