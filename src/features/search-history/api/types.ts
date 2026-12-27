export interface TSearchHistory {
  id: number;
  agency_id: number;
  query_string: string;
  query_json: QueryJSON | string | null;
  total_flights_found: number;
  meta_data: Partial<MetaData> | null;
  searched_at: string;
  agency_info: AgencyInfo | null;
}

export interface AgencyInfo {
  id: number;
  name: string;
  logo: string;
  phone: string;
}

export interface MetaData {
  maximum_base_amount: number;
  minimum_base_amount: number;
  maximum_vendor_amount: number;
  minimum_vendor_amount: number;
  maximum_final_payable_amount: number;
  minimum_final_payable_amount: number;
}

export interface QueryJSON {
  child?: string;
  class: string;
  route: string;
  trips?: string;
  adults: string;
  infant?: string;
  origin?: string;
  returndate?: string;
  destination?: string;
  departuredate?: string;
}

export interface TSearchHistoryStatisticsSummary {
  total_search_count: number;
  total_flights_found: number;
  average_flights_found: string;
  unique_agency_count: number;
}

export interface TRouteRanking {
  rank: number;
  origin: string;
  destination: string;
  departure_dates: string[];
  search_count: number;
  unique_agency_count: number;
  total_flights_found: number;
  route: string;
}

export interface TAgencyRanking {
  rank: number;
  agency_info: AgencyInfo | null;
  search_count: number;
  total_flights_found: number;
}

export interface TOriginRanking {
  rank: number;
  origin: string;
  search_count: number;
}

export interface TDestinationRanking {
  rank: number;
  destination: string;
  search_count: number;
}

export interface TCabinClassRanking {
  rank: number;
  cabin_class: string;
  search_count: number;
}

export interface TTripTypeRanking {
  rank: number;
  trip_type: string;
  search_count: number;
}

export interface TSearchHistoryStatisticsPeriod {
  period: 'today' | 'this_week' | 'this_month';
  summary: TSearchHistoryStatisticsSummary;
  route_ranking: TRouteRanking[];
  agency_ranking: TAgencyRanking[];
  origin_ranking: TOriginRanking[];
  destination_ranking: TDestinationRanking[];
  cabin_class_ranking: TCabinClassRanking[];
  trip_type_ranking: TTripTypeRanking[];
}

export type HistoryFilters = { page: number; limit: number; q: string };
export type HistoryResponse<T> = { success: boolean; data?: T; total?: number; message?: string };
