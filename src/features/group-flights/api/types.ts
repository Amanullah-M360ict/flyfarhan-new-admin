export interface GroupFlight {
  id: number;
  origin: string;
  destination: string;
  carrier: string;
  group_country: number;
  group_country_name: string;
  flight_number: string;
  departure_time: string;
  departure_time_zone: string;
  arrival_time: string;
  arrival_time_zone: string;
  created_at: string;
  status: boolean;
  created_by: string;
}

export interface GroupFlightsResponse<T> {
  success: boolean;
  data?: T;
  total?: number;
  message?: string;
}

export interface GroupFlightPayload {
  origin: string;
  destination: string;
  carrier: string;
  group_country: number;
  flight_number: string;
  departure_time: string;
  departure_time_zone: string;
  arrival_time: string;
  arrival_time_zone: string;
}
