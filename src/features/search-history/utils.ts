import type { QueryJSON, TSearchHistory } from './api/types';
const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: '2-digit',
  timeZone: 'UTC'
});
const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Dhaka'
});
export function historyDate(value?: string, withTime = false) {
  if (!value) return '-';
  const normalized =
    withTime &&
    /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}/.test(value) &&
    !/(?:Z|[+-]\d{2}:?\d{2})$/i.test(value)
      ? value.replace(' ', 'T') + '+06:00'
      : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return '-';
  return (withTime ? timeFormatter : dateFormatter).format(date);
}
export function historyNumber(value?: string | number | null) {
  if (value == null || value === '') return '-';
  const number = Number(value);
  return Number.isFinite(number)
    ? number.toLocaleString('en-US', { maximumFractionDigits: 2 })
    : '-';
}
export function searchQuery(row: TSearchHistory): Partial<QueryJSON> {
  if (row.query_json && typeof row.query_json === 'object' && !Array.isArray(row.query_json))
    return row.query_json;
  if (typeof row.query_json === 'string') {
    try {
      const parsed: unknown = JSON.parse(row.query_json);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed))
        return parsed as Partial<QueryJSON>;
    } catch {
      /* Fall back to the stored query string. */
    }
  }
  const raw = row.query_string ?? '';
  return Object.fromEntries(
    new URLSearchParams(raw.includes('?') ? raw.slice(raw.indexOf('?') + 1) : raw)
  );
}
export function searchLegs(query: Partial<QueryJSON>) {
  if (query.route !== 'multiway')
    return [
      {
        origin: query.origin || '-',
        destination: query.destination || '-',
        date: query.departuredate
      }
    ];
  const parts = (query.trips ?? '').split(',').map((part) => part.trim());
  const legs: { origin: string; destination: string; date?: string }[] = [];
  for (let index = 0; index + 1 < parts.length; index += 3) {
    if (parts[index] || parts[index + 1])
      legs.push({
        origin: parts[index] || '-',
        destination: parts[index + 1] || '-',
        date: parts[index + 2]
      });
  }
  return legs.length
    ? legs
    : [
        {
          origin: query.origin || '-',
          destination: query.destination || '-',
          date: query.departuredate
        }
      ];
}
export function travelerCount(query: Partial<QueryJSON>) {
  return [query.adults, query.child, query.infant].reduce<number>((total, value) => {
    const count = Number(value);
    return total + (Number.isFinite(count) && count > 0 ? count : 0);
  }, 0);
}
export function tripLabel(value?: string) {
  return value === 'roundway'
    ? 'Return'
    : value === 'multiway'
      ? 'Multi-city'
      : value === 'oneway'
        ? 'One way'
        : value || '-';
}
