export interface TB2CFlightBooking {
  booking_id: number;
  agency_name: null;
  created_by: string;
  created_at: string;
  flyhub_booking_id: null;
  pnr_code: string;
  total_passenger: number;
  booking_created_at: string;
  booking_status: string;
  ticket_issue_last_time: Date;
  base_fare: string;
  total_tax: string;
  payable_amount: string;
  journey_type: string;
  api: string;
  route: string;
  username: string;
  ticket_price: string;
  discount: string;
  user_info: B2CUser;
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
  assigned_to: number;
  assigned_to_name: string;
  segments: B2CFlightBookingSegment[];
}
interface B2CUser {
  email: string;
  id: number;
  name: string;
  phone: string;
  photo: string;
}

export interface B2CFlightBookingSegment {
  airline: string;
  departure_date: string;
  departure_time: string;
  airline_code: string;
}
export type TB2CFlightBookingDetails = {
  id: number;
  agency_id: number;
  created_by: string;
  agency_name: string;
  pnr_code: string;
  refundable: boolean;
  airline_pnr: string;
  booking_status: string;
  api_booking_id: null;
  total_passenger: number;
  created_at: string;
  status: string;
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
  invoices: TB2CInvoice[];
  segment: Segment[];
  traveler: Traveler[];
  trackings: Tracking[];
  pricing: TPricing;
  child_bookings_recursive: number[];

  user_info: UserInfo;
};

export interface UserInfo {
  id: number;
  name: string;
  phone: string;
  email: string;
  logo: string;
}

type TPricing = {
  ait: number;
  base_fare: number;
  final_payable_amount: number;

  final_payable_amoun: number;
  total_convenience_fee: number;
  total_discount: number;
  total_tax: number;
  vendor_amount: number;
  vendor_convenience_fee: number;
  vendor_discount: number;
  vendor_extra_amount: number;
  vendor_tax: number;
};

export interface TB2CInvoice {
  id: number;
  status: number;
  user_id: number;
  ref_id: number;
  description: string;
  total_amount: string;
  booking_request_id: unknown;
  invoice_number: string;
  created_at: string;
  created_by: unknown;
  ref_type: string;
  refund_amount: string;
  is_active: boolean;
  amount_paid: string;
  amount_refunded: string;
  due: string;
  payments: {
    id: number;
    amount: number;
    date: string;
    type: string;
    details: string;
    ref: string;
  }[];
}

export interface Tracking {
  message: string;
  created_at: string;
  action_taker_name: string;
  action_taker_type: string;
}

export interface Segment {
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
  baggage_description: string;
  title: string;
  reference: string;
  first_name: string;
  last_name: string;
  type: string;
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
  ait: number;
  payable: number;
  discount: number;
  base_fare: number;
  total_tax: number;
  total_price: number;
  convenience_fee: number;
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

export type BookingFilters = {
  page: number;
  limit: number;
  q: string;
  status: string;
  airline: string;
};
export type BookingResponse<T> = { success: boolean; data?: T; total?: number; message?: string };
export const bookingStatuses = [
  { value: '', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'booked', label: 'Hold' },
  { value: 'processing', label: 'Processing' },
  { value: 'issued', label: 'Issued' },
  { value: 'booking-cancelled', label: 'Cancelled' },
  { value: 'cancel_requested', label: 'Cancel requested' }
];
