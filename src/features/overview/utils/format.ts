import { bookingChannels, type DashboardData } from '../api/types';

export const channelLabels = { b2b: 'B2B', b2c: 'B2C', group: 'Group' } as const;
export const MONTHLY_SALES_TARGET = 20_000_000;

export function count(value: number | null | undefined): string {
  return value == null
    ? '—'
    : new Intl.NumberFormat('en-BD', { maximumFractionDigits: 0 }).format(value);
}

export function money(value: number | null | undefined): string {
  return value == null
    ? '—'
    : new Intl.NumberFormat('en-BD', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      }).format(value);
}

export function sumKnown(...values: (number | null | undefined)[]): number | null {
  return values.some((value) => value == null)
    ? null
    : values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
}

export function totalBookings(data: DashboardData): number | null {
  return sumKnown(...bookingChannels.map((channel) => data.booking_count[channel]?.all));
}

export function dateLabel(value: string): string {
  if (!value) return '—';
  const timestamp = /^\d{10,13}$/.test(value)
    ? Number(value) * (value.length === 10 ? 1000 : 1)
    : value.replace(' ', 'T');
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Dhaka',
        day: '2-digit',
        month: 'short',
        year: '2-digit'
      }).format(date);
}

export function dhakaDate(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const date = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return date.year + '-' + date.month + '-' + date.day;
}
