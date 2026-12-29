export function partialMoney(value?: number | string | null) {
  if (value === null || value === undefined || String(value).trim() === '') return '-';
  const number = Number(value);
  return Number.isFinite(number)
    ? 'BDT ' +
        number.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '-';
}
export function partialPaidState(value?: number | string | null) {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === '' ||
    !Number.isFinite(Number(value))
  )
    return 'unknown';
  return Number(value) <= 0 ? 'paid' : 'unpaid';
}
export function partialDate(value?: string | null, time = false) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '-'
    : date.toLocaleString('en-GB', {
        timeZone: 'Asia/Dhaka',
        day: '2-digit',
        month: 'short',
        year: '2-digit',
        ...(time ? { hour: '2-digit', minute: '2-digit' } : {})
      });
}
