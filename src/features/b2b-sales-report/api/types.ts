export interface TPaxInfo {
  pax_name: string;
  pax_type: string;
  ticket_number: string;
}

export interface TPartialPayment {
  allow_partial: boolean;
  payment_within?: number;
  partial_percentage: number;
  travel_date_from_now: number;
}

export interface TPricing {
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
}

export interface TPayment {
  id: number;
  agency_id: number;
  type: string;
  amount: number;
  date: string;
  details: string;
  ref: string;
}

export interface TInvoice {
  id: number;
  status: number;
  agency_id: number;
  ref_id: number;
  description: string;
  invoice_number: string;
  created_at: string;
  created_by: null | string;
  total_amount: string;
  ref_type: string;
  is_active: boolean;
  due_clear_last_date: string;
  is_expired: boolean;
  amount_paid: string;
  amount_refunded: string;
  due: string;
  payments: TPayment[];
}

export interface TB2BSaleItem {
  booking_id: number;
  booking_date: string;
  journey_type: string;
  departure_date: string;
  arrival_date: string;
  airline: string;
  flight_number: string;
  class: string;
  pax_info: TPaxInfo[];
  partial_payment: TPartialPayment;
  status: string;
  issued_at: string;
  pnr_code: string;
  route: string;
  total_passenger: number;
  profit: number;
  pricing: TPricing | null;
  api: string;
  agency_name: string;
  invoice: TInvoice | null;
}

export interface TB2BSalesReportData {
  total_profit_amount: number;
  total_sales_amount: number;
  total_vendor_amount: number;
  total_refund_amount: number;
  total_due_amount: number;
  total_sales: number | string;
  sales: TB2BSaleItem[];
}

export interface TB2BSalesReportResponse {
  success: boolean;
  message: string;
  data: TB2BSalesReportData;
}

export type SalesFilters = {
  start_date: string;
  end_date: string;
  agency_id: string;
  api_name: string;
  airline_code: string;
};
export type SalesListParams = SalesFilters & { skip: number; limit: number };
export type B2BSale = TB2BSaleItem;

export interface TGroupFareSaleItem {
  booking_id: number;
  fare_id: number;
  booking_date: string;
  booking_status: string;
  total_passenger: number;
  original_b2b_price: string;
  applied_b2b_price: string;
  agency_id: number;
  agency_name: string;
  invoice_id: number;
  invoice_number: string;
  invoice_is_active: boolean;
  invoice_is_expired: boolean;
  invoice_due_clear_last_date: string | null;
  fare_type: string;
  travel_date: string;
  return_date: string | null;
  origin: string;
  destination: string;
  carrier_code: string;
  pnr: string;
  vendor: string;
  route: string;
  vendor_total_cost: string;
  pax_count: string;
  travelers: { name: string; gender: string }[];
  amount_debited: string;
  invoice_total_amount: string;
  amount_paid: string;
  amount_refunded: string;
  due: string;
  payments: {
    id: number;
    agency_id: number;
    type: string;
    amount: number;
    date: string;
    details: string;
    ref: string;
  }[];
  fare_total_sales: string;
  fare_profit_loss: string;
  booking_profit_loss: string;
}

export interface TGroupFareSalesReportData {
  total_profit_amount: number;
  total_sales_amount: number;
  total_vendor_amount: number;
  total_sales: number;
  sales: TGroupFareSaleItem[];
}

export interface TGroupFareSalesReportResponse {
  success: boolean;
  message: string;
  data: TGroupFareSalesReportData;
}

export type SalesReportKind = 'b2b' | 'group-fare';
export interface SalesReportData<T> {
  total_profit_amount: number;
  total_sales_amount: number;
  total_vendor_amount: number;
  total_refund_amount?: number;
  total_due_amount?: number;
  total_sales: number | string;
  sales: T[];
}
export interface SalesReportResponse<T> {
  success: boolean;
  message: string;
  data: SalesReportData<T>;
}
