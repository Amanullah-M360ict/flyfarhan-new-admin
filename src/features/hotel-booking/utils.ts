const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC'
});
export function hotelDate(value?: string | null, withTime = false) {
  if (!value) return '-';
  const normalized = value.replace(' ', 'T');
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return '-';
  return (
    dateFormat.format(date) +
    (withTime && normalized.includes('T') ? ' ' + normalized.split('T')[1].slice(0, 5) : '')
  );
}
export function hotelMoney(value?: number | string | null, currency = 'BDT') {
  if (value == null || value === '') return '-';
  const amount = Number(value);
  return Number.isFinite(amount)
    ? currency +
        ' ' +
        amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '-';
}
export function hotelNights(checkin?: string, checkout?: string) {
  const start = new Date(checkin?.slice(0, 10) || '').getTime(),
    end = new Date(checkout?.slice(0, 10) || '').getTime();
  return Number.isFinite(start) && Number.isFinite(end) && end >= start
    ? Math.ceil((end - start) / 86400000)
    : null;
}
export function hotelImage(value?: string | null) {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return 'https://images.grnconnect.com/' + value.replace(/^\/+/, '');
}
export function hotelWebsite(value: string) {
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : 'https://' + value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}
export function travelerType(type?: string) {
  return ['AD', 'ADT', 'adult'].includes(type ?? '')
    ? 'Adult'
    : ['CH', 'CHD', 'child'].includes(type ?? '')
      ? 'Child'
      : type || '-';
}
