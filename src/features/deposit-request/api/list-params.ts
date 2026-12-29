import type { DepositFilters, DepositListParams } from './types';
const positiveId = (value: string) => /^[1-9]\d*$/.test(value);
const validDepositDate = (value: string) =>
  !value ||
  (/^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value);

export function validDepositDateRange(from: string, to: string) {
  return validDepositDate(from) && validDepositDate(to) && (!from || !to || from <= to);
}
export function buildDepositListParams(filters: DepositListParams) {
  const p = new URLSearchParams({ skip: String(filters.skip), limit: String(filters.limit) });
  if (['BANK', 'CASH', 'MFS', 'CHEQUE'].includes(filters.q)) p.set('deposit_type', filters.q);
  if (['PENDING', 'APPROVED', 'REJECTED'].includes(filters.status)) p.set('status', filters.status);
  if (positiveId(filters.agency_id)) p.set('agency_id', filters.agency_id);
  if (filters.start_date) p.set('last_date_from', filters.start_date);
  if (filters.end_date) p.set('last_date_to', filters.end_date);
  if (positiveId(filters.deposited_to_acc_ref))
    p.set('deposited_to_acc_ref', filters.deposited_to_acc_ref);
  return p;
}
// Preserve the old report endpoint's date/account contract; list pagination is never exported.
export function buildDepositReportParams(filters: DepositFilters, today: string) {
  const from = filters.start_date || today,
    to = filters.end_date || today;
  if (!validDepositDateRange(from, to))
    throw new Error('Choose a valid start and end date for the report.');
  const p = new URLSearchParams({ last_date_from: from, last_date_to: to });
  if (positiveId(filters.deposited_to_acc_ref))
    p.set('deposited_to_acc_ref', filters.deposited_to_acc_ref);
  return p;
}
