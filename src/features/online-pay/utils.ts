// Mirror the old route's local pagination without refetching the full dataset.
export function onlineDepositPage<T>(
  records: readonly T[],
  requestedPage: number,
  pageSize: number
) {
  const size = Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : 15;
  const pages = Math.max(1, Math.ceil(records.length / size));
  const page = Math.min(
    pages,
    Number.isFinite(requestedPage) && requestedPage >= 1 ? Math.floor(requestedPage) : 1
  );
  return { data: records.slice((page - 1) * size, page * size), total: records.length, page };
}
export function onlineDepositAmount(
  amount: string | number | null | undefined,
  currency?: string | null
) {
  if (amount === null || amount === undefined || String(amount).trim() === '') return '-';
  const number = Number(amount);
  if (!Number.isFinite(number)) return '-';
  return (
    number.toLocaleString('en-BD', { maximumFractionDigits: 2 }) + (currency ? ' ' + currency : '')
  );
}
export function onlineDepositDate(value?: string | null) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '-'
    : date.toLocaleString('en-GB', {
        timeZone: 'Asia/Dhaka',
        day: '2-digit',
        month: 'short',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
}
