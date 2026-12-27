export function invoiceMoney(value: string | number | null | undefined) {
  const amount = Number(value);
  return value == null || value === '' || !Number.isFinite(amount)
    ? '—'
    : new Intl.NumberFormat('en-BD', {
        style: 'currency',
        currency: 'BDT',
        currencyDisplay: 'code',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount);
}
export function invoiceDate(value?: string | null, withTime = false) {
  if (!value) return '—';
  const date = new Date(value.slice(0, 10) + 'T00:00:00Z');
  if (Number.isNaN(date.getTime())) return value;
  const formatted = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date);
  const time = withTime ? value.match(/\d{2}:\d{2}/)?.[0] : undefined;
  return formatted + (time ? ' · ' + time : '');
}
