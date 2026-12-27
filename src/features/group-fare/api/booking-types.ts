export interface TGroupFareBooking {
  id: number;
  flight_id: number;
  total_passenger: number;
  status: string;
  original_b2b_price: string;
  applied_b2b_price: string;
  created_at: string;
  updated_at: null;
  created_by: string;
  agency_info: AgencyInfo;
  flight_info: FlightInfo;
  amount_debited: number;
  is_ticket_sent: boolean;
  pax: TGroupFareBookingPax[];
}

export interface AgencyInfo {
  id: number;
  name: string;
  logo: string;
  email: string;
}

export interface FlightInfo {
  id: number;
  type: string;
  origin: string;
  destination: string;
  travel_date: string;
  pnr: string;
}

export interface TGroupFareBookingPax {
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
  agency_info: AgencyInfo;
}
