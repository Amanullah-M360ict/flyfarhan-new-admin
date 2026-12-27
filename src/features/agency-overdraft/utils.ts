export function inputDateTime(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
export function overdraftDate(value?: string) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date)
    : '-';
}
export function overdraftMoney(value?: number | string) {
  const amount = Number(value ?? 0);
  return (
    'BDT ' +
    (Number.isFinite(amount) ? amount : 0).toLocaleString('en-US', { maximumFractionDigits: 2 })
  );
}
