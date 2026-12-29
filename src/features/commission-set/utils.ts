import type { Rule } from './api/types';
export function text(value: unknown): string {
  return value === null || value === undefined
    ? '-'
    : Array.isArray(value)
      ? value.map(text).join(', ')
      : ['string', 'number', 'boolean'].includes(typeof value)
        ? String(value)
        : '-';
}
export function rowId(row: Rule) {
  return Number(row.id ?? row.key);
}
export function codes(value: string) {
  return [
    ...new Set(
      value
        .split(',')
        .map((v) => v.trim().toUpperCase())
        .filter(Boolean)
    )
  ];
}
export function numeric(value: string) {
  if (!value.trim() || !Number.isFinite(Number(value)) || Number(value) < 0)
    throw new Error('Enter a nonnegative number');
  return Number(value);
}
export function localRows<T>(
  rows: readonly T[],
  filter: string,
  page: number,
  size: number,
  search: (row: T) => string
) {
  const q = filter.trim().toLowerCase(),
    matched = q ? rows.filter((row) => search(row).toLowerCase().includes(q)) : rows;
  const current = Math.min(page, Math.max(1, Math.ceil(matched.length / size)));
  return {
    data: matched.slice((current - 1) * size, current * size),
    total: matched.length,
    page: current
  };
}
export function date(value: string) {
  if (!Number.isFinite(Date.parse(value))) return '-';
  return new Date(value).toLocaleString('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}
