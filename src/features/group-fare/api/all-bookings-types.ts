export interface TAllGroupFareBookingInvoice {
  id: number;
  status: number;
  agency_id: number;
  ref_id: number;
  description: string;
  invoice_number: string;
  created_at: string;
  created_by: string | null;
  total_amount: string;
  ref_type: string;
  is_active: boolean;
  due_clear_last_date: string | null;
  is_expired: boolean;
  amount_paid: string;
  amount_refunded: string;
  due: string;
  payments: TAllGroupFareBookingPayment[];
}

export interface TAllGroupFareBookingPayment {
  id: number;
  agency_id: number;
  type: string;
  amount: number;
  date: string;
  details: string;
  ref: string;
}

export interface TAllGroupFareBookingPax {
  id: number;
  flight_id: number;
  booking_id: number;
  agency_id: number;
  reference: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  passport_number: string;
  passport_exp_date: string;
  passport_copy: string | null;
  visa_copy: string | null;
  email: string;
  phone: string;
  type?: string;
}

export interface TAllGroupFareBooking {
  id: number;
  flight_id: number;
  total_passenger: number;
  status: string;
  customer_note: string | null;
  original_b2b_price: string;
  applied_b2b_price: string;
  created_at: string;
  updated_at: string | null;
  created_by: string;
  agency_info: {
    id: number;
    name: string;
    logo: string;
    email: string;
  };
  flight_info: {
    id: number;
    type: string;
    origin: string;
    destination: string;
    travel_date: string;
    pnr: string;
  };
  pax: TAllGroupFareBookingPax[];
  invoice: TAllGroupFareBookingInvoice | null;
}

export type AllBookingsFilters = {
  page: number;
  limit: number;
  agency_id: string;
  api_name: string;
  status: string;
};
export type GroupTicketInfo = {
  id: number;
  flight_id: number;
  ticket_url: string;
  sent_booking_ids: number[];
  logs: { timestamp: string; message: string; status?: string }[];
  created_at: string;
  updated_at: string | null;
  created_by?: number;
  updated_by?: number;
};
export type GroupBookingDetail = TAllGroupFareBooking & {
  is_ticket_sent?: boolean;
  amount_debited?: number;
  ticket_info?: GroupTicketInfo | null;
  group_fare?: Partial<import('./types').TGroupFare> & {
    route?: string;
    vendor?: string;
    carrier_name?: string;
    carrier_logo?: string;
  };
};
