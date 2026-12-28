export interface IAgency {
  id: number;
  agency_logo: string;
  agency_name: string;
  email: string;
  phone: string;
  status: boolean;
  reputation: string;
  trade_license: string;
  address: string;
  created_at: string;
  commission_set_id: number;
  commission_set_name: string;
  is_registration_request: boolean;
  district: string;
  division: string;
  balance: string;
  login_history: { login_time: string; user_id: number }[];
}
export type IAgencyDetails = {
  id: number;
  agency_logo: string;
  country: string;
  agency_name: string;
  email: string;
  overdraft_permission: boolean;
  book_permission: boolean;
  hotel_markup_set: number;
  phone: string;
  status: boolean;
  commission: string;
  caab: string;
  created_at: string;
  created_by: number;
  ref_id: string;
  commission_set_id: number;
  trade_license: string;
  address: string;
  reputation: string;
  kam: number;
  is_registration_request: boolean;
  city: string;
  partial_payment_permission: boolean;
  group_fare_permission: boolean;
  commission_set_name: string;
  users: TAgencyUser[];
  statistics: TStatistics;
  key_account_manager: TKam;
  usable_fund: UsableFund;
};

export interface UsableFund {
  usableFund: number;
  ledgerBalance: number;
  overdraftLimit: number;
  remainingLimit: number;
}
export interface TKam {
  name: string;
  email: string;
  phone: string;
}
export interface TStatistics {
  deposit_summary: DepositSummary;
  booking_summary: BookingSummary;
}

export interface DepositSummary {
  lifetime_credit: number;
  lifetime_debit: number;
  current_balance: number;
}

export interface BookingSummary {
  pending_bookings: number;
  issued_bookings: number;
  reissued_bookings: number;
  cancelled_bookings: number;
  total_original_bookings: number;
}

export interface TAgencyUser {
  id: number;
  name: string;
  email: string;
  mobile_number: string;
  photo: string;
  status: boolean;
  nid: string;
  login_history: { login_time: string }[];
}

export type Lookup = { id: number; name?: string; username?: string };

export type AgencyListFilterValues = {
  q: string;
  status: string;
  type: string;
  reputation: string;
};
export type AgencyListParams = AgencyListFilterValues & { page: number; limit: number };
