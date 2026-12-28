export type Lookup = {
  id: number;
  name?: string;
  agency_name?: string;
  api?: string;
  origin?: string;
  destination?: string;
  carrier?: string;
  group_country?: number;
  flight_number?: string;
  departure_time?: string;
  departure_time_zone?: string;
  arrival_time?: string;
  arrival_time_zone?: string;
  iata_code?: string;
  city_name?: string;
  country?: string;
  code?: string;
};
export type Result<T> = { success: boolean; message?: string; data?: T; total?: number };

export interface TGroupFare {
  id: number;
  status: string;
  flight_id: number;
  type: string;
  travel_date: string;
  return_date: string;
  origin: string;
  destination: string;
  carrier_code: string;
  refundable: boolean;
  auto_cancel_hours: number;
  pnr: string;
  is_active: boolean;
  extra_description: string;
  vendor_total_cost: string;
  group_country_id: number;
  group_country_name: string;
  fare: Fare;
  availability: Availability;
  leg_descriptions: LegDescription[];
  carrier_info: CarrierInfo;
  booking_data: BookingDatum[];
  total_debited_amount: number;

  profit: number;
  pax_count: number;
}

export interface Availability {
  baggage_weight: number;
  baggage_unit: string;
  total_seats: number;
  reserved_seats: number;
  is_meal_provided: boolean;
  available_seats: number;
  fare_class: string;
  hand_baggage_weight: number;
  hand_baggage_unit: string;
  max_child_seats: number;
}

export interface BookingDatum {
  applied_b2b_price: string;
  total_pax: string;
}

export interface CarrierInfo {
  airline_name: string;
  airline_logo: string;
}

export interface Fare {
  b2b_price: number;
  b2c_price: number;
  child_b2b_price: number;
  child_b2c_price: number;
  infant_b2b_price: number;
  infant_b2c_price: number;
  adult_vendor_cost: number;
  child_vendor_cost: number;
  infant_vendor_cost: number;
}

export interface LegDescription {
  id: number;
  origin: string;
  destination: string;
  departure_timestamp: string;
  arrival_timestamp: string;
}

export type FareFilters = {
  search?: string;
  page: number;
  limit: number;
  type: string;
  origin: string;
  destination: string;
  status: string;
  from_date: string;
  before_date: string;
};
export type FareFormValues = {
  flight: Record<string, string>;
  legs: { key: string; segments: Record<string, string>[] }[];
};
export type FareDetail = Record<string, unknown> & {
  id: number;
  legs: {
    id?: number;
    segments: (Record<string, string | number | null> & {
      departure_timestamp: string;
      arrival_timestamp: string;
    })[];
  }[];
};
