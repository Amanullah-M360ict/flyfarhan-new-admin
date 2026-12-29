export interface PartialPaymentRecord {
  id: number;
  agency_id: number;
  type: string;
  amount: number | string;
  date: string;
  details: string;
  ref: string;
}
export interface PartialPayment {
  id: number;
  agency_id: number;
  total_amount: string;
  ref_id: number;
  ref_type: string;
  description: string | null;
  invoice_number: string;
  created_at: string;
  due_clear_last_date: string | null;
  amount_paid: string;
  amount_refunded: string | null;
  due: string;
  payments: PartialPaymentRecord[];
  agency_info: {
    agency_name: string;
    agency_logo: string | null;
    agency_email: string | null;
    agency_phone: string | null;
    agency_address: string | null;
  } | null;
  booking: {
    status: string;
    created_at: string;
    issued_at: string | null;
    travel_date: string | null;
  } | null;
}
export type PartialFilters = {
  status: string;
  due: string;
  last_date_from: string;
  last_date_to: string;
  q: string;
};
export type PartialListParams = PartialFilters & { skip: number; limit: number };
export interface PartialsResponse {
  success?: boolean;
  message?: string;
  data?: PartialPayment[];
  total?: number | string;
  total_due?: string | number | null;
  current_page?: number;
  last_page?: number;
  per_page?: number;
}
