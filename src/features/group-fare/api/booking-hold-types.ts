export interface BookingHoldAgency {
  id: number;
  name: string;
  logo: string;
  email: string;
}

export interface TBookingHold {
  id: number;
  /** Group fare id (the API names it `flight_id`). */
  flight_id: number;
  total_asked_seats: number;
  hold_until: string;
  is_active: boolean;
  note: string;
  created_at: string;
  updated_at: string | null;
  hold_for_agency_info: BookingHoldAgency;
}

export type BookingHoldStatusFilter = 'all' | 'active' | 'inactive' | 'expired';

export interface BookingHoldFilters {
  page: number;
  limit: number;
  q: string;
  status: BookingHoldStatusFilter;
}

export interface BookingHoldUpdatePayload {
  is_active: boolean;
  note: string;
}

export interface BookingHoldCreatePayload {
  /** Group fare id — the API stores it in the hold's `flight_id`. */
  flight_id: number;
  total_asked_seats: number;
  hold_for_agency_id: number;
  hold_until: string;
  note?: string;
}
