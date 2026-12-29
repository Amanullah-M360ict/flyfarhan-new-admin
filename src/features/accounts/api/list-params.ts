import type { AccountsListParams } from './types';
export function buildAccountsListParams(filters: AccountsListParams) {
  const params = new URLSearchParams({ skip: String(filters.skip), limit: String(filters.limit) });
  const search = filters.q.trim();
  if (search) params.set('filter', search);
  if (['BANK', 'CASH', 'MFS'].includes(filters.status)) params.set('type', filters.status);
  return params;
}
