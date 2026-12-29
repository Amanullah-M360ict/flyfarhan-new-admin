export function transactionAmount(value: string | number | null | undefined) {
  if (value === null || value === undefined || String(value).trim() === '') return '-';
  const amount = Number(value);
  return Number.isFinite(amount)
    ? 'BDT ' +
        amount.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '-';
}
export function transactionDate(value?: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return '-';
  return new Date(value).toLocaleString('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}
