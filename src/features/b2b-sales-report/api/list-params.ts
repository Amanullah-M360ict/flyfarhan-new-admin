import type { SalesFilters, SalesListParams, SalesReportKind } from './types';
export function salesFilterDefaults(today: string): SalesFilters {
  return {
    start_date: today.slice(0, 7) + '-01',
    end_date: today,
    agency_id: '',
    api_name: '',
    airline_code: ''
  };
}
const validDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;
export function validSalesDateRange(from: string, to: string) {
  return validDate(from) && validDate(to) && from <= to;
}
export function buildSalesParams(
  filters: SalesListParams,
  download = false,
  kind: SalesReportKind = 'b2b'
) {
  const p = new URLSearchParams();
  p.set(kind === 'group-fare' ? 'travel_date_from' : 'start_date', filters.start_date);
  p.set(kind === 'group-fare' ? 'travel_date_to' : 'end_date', filters.end_date);
  if (/^[1-9]\d*$/.test(filters.agency_id)) p.set('agency_id', filters.agency_id);
  if (filters.api_name.trim())
    p.set(kind === 'group-fare' ? 'vendor' : 'api_name', filters.api_name.trim());
  if (kind === 'b2b' && filters.airline_code.trim())
    p.set('carrier_code', filters.airline_code.trim().toUpperCase());
  if (!download) {
    p.set('skip', String(filters.skip));
    p.set('limit', String(filters.limit));
  }
  return p;
}
