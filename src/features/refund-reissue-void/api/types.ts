export interface TRefundReissue {
  id: number;
  agency_id: number;
  flight_booking_id: number | null;
  group_booking_id: number | null;
  request_type: string;
  client_note: string;
  admin_note: null;
  charges: charges;
  started_at: string;
  completed_at: null;
  status: string;
  reissue_date: string;
  completed_by: null;
  reject_reason: null;
  client_accepts: boolean | null;
  client_accepts_last_time: null;
  staff_status: string;
  staff_id: number | null;
  external_status?: string | null;
  external_status_updated_at?: string | null;
  traveler_id: null;
  booked_by: string;
  contact_phone: string;
  booking: Booking;
  travelers: Traveler[];
  assigned_staff_info: { name: string };
  booking_invoice: BookingInvoice;
  reissue_invoice: ReissueInvoice;
}

export interface ReissueInvoice {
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
  is_active: boolean;
  due_clear_last_date: null;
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
  date: Date;
  details: string;
  ref: string;
}

export interface BookingInvoice {
  id: number;
  status: number;
  agency_id: number;
  ref_id: number;
  description: string;
  invoice_number: string;
  created_at: Date;
  created_by: null;
  total_amount: string;
  ref_type: string;
  is_active: boolean;
  due_clear_last_date: null;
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
  date: Date;
  details: string;
  ref: string;
}

export interface charges {
  payable: number;
  used_fare: number;
  penalty_charge: number;
  service_charge: number;
  original_amount: number;
  fare_diff_charge: number;
}
export interface Booking {
  api: string;
  route: string;
  pnr: string;
  refundable: boolean;
  created_at: Date;
  issued_at: Date;
  travel_date: string;
  plating_carrier: string;
  booking_amount: number;
}

export interface Traveler {
  id: number;
  traveler_id: number;
  first_name: string;
  last_name: string;
  type: string;
  ticket_number: string;
  fare: Fare;
}

export interface Fare {
  ait: number;
  payable: number;
  discount: number;
  base_fare: number;
  total_tax: number;
  total_price: number;
  vendor_total: number;
  convenience_fee: number;
}
