export interface InvoiceAgency {
  agency_name: string;
  agency_logo: string;
  agency_email?: string;
  agency_phone?: string;
  agency_address?: string;
  email?: string;
  phone?: string;
  address?: string;
}
export interface AgencyInvoice {
  id: number;
  agency_id: number;
  total_amount: string;
  ref_id: number;
  ref_type: string;
  description: string;
  invoice_number: string;
  created_at: string;
  due_clear_last_date: string;
  agency_info: InvoiceAgency;
  amount_paid: string;
  amount_refunded: string;
  due: string;
}
export interface Payment {
  id: number;
  agency_id: number;
  type: string;
  amount: number;
  date: string;
  details: string;
  ref: string;
}
export interface TInvoiceDetails extends AgencyInvoice {
  status: number;
  is_active: boolean;
  created_by: number | null;
  payments: Payment[];
}
export type InvoiceFilters = { page: number; limit: number; due?: string; agency_id?: string };
