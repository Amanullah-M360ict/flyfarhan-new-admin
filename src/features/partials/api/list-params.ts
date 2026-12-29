import type { PartialFilters, PartialListParams } from './types';
export const partialDefaults: PartialFilters = {
  status: '',
  due: '',
  last_date_from: '',
  last_date_to: '',
  q: ''
};
const dateValid = (value: string) =>
  !value ||
  (/^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value);
export function validPartialDateRange(from: string, to: string) {
  return dateValid(from) && dateValid(to) && (!from || !to || from <= to);
}
export function partialTomorrow(today: string) {
  return new Date(Date.parse(today + 'T00:00:00Z') + 86_400_000).toISOString().slice(0, 10);
}
export function partialPresetPatch(value: string, today: string): Partial<PartialFilters> {
  const patch = { status: '', due: '', last_date_from: '', last_date_to: '' };
  if (value === 'today' || value === 'tomorrow') {
    const date = value === 'today' ? today : partialTomorrow(today);
    return { ...patch, status: value, last_date_from: date, last_date_to: date };
  }
  if (value === 'paid' || value === 'unpaid')
    return { ...patch, status: value, due: value === 'paid' ? 'false' : 'true' };
  return patch;
}
export function partialDatePatch(from: string, to: string): Partial<PartialFilters> {
  return {
    last_date_from: from,
    last_date_to: to,
    status: from || to ? 'custom' : '',
    due: from || to ? 'true' : ''
  };
}
export function activePartialPreset(filters: PartialFilters, today: string) {
  if (filters.last_date_from || filters.last_date_to) {
    if (filters.due !== 'true' && filters.last_date_from === filters.last_date_to) {
      if (filters.last_date_from === today) return 'today';
      if (filters.last_date_from === partialTomorrow(today)) return 'tomorrow';
    }
    return 'custom';
  }
  return filters.due === 'true' ? 'unpaid' : filters.due === 'false' ? 'paid' : 'all';
}
export function buildPartialListParams(filters: PartialListParams) {
  const p = new URLSearchParams({
    skip: String(filters.skip),
    limit: String(filters.limit),
    is_expired: 'false'
  });
  if (filters.due === 'true' || filters.due === 'false') p.set('due', filters.due);
  if (filters.last_date_from) p.set('last_date_from', filters.last_date_from);
  if (filters.last_date_to) p.set('last_date_to', filters.last_date_to);
  if (/^[1-9]\d*$/.test(filters.q)) p.set('agency_id', filters.q);
  return p;
}
