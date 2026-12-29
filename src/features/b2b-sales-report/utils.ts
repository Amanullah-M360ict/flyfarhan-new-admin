export function salesMoney(value?: number | string | null, signed = false) {
  if (value === null || value === undefined || String(value).trim() === '') return '-';
  const number = Number(value);
  return Number.isFinite(number)
    ? 'BDT ' +
        number.toLocaleString('en-BD', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
          signDisplay: signed ? 'exceptZero' : 'auto'
        })
    : '-';
}
export function salesCount(value?: number | string | null) {
  if (value === null || value === undefined || String(value).trim() === '') return '-';
  const count = Number(value);
  return Number.isFinite(count) ? count.toLocaleString('en-BD') : '-';
}
export function salesDate(value?: string | null) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '-'
    : date.toLocaleDateString('en-GB', {
        timeZone: 'Asia/Dhaka',
        day: '2-digit',
        month: 'short',
        year: '2-digit'
      });
}
