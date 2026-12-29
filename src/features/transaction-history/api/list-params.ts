import type { TransactionListParams, TransactionFilters } from './types';
export const transactionDefaults: TransactionFilters = { filter: '', type: '' };
export function buildTransactionParams(filters: TransactionListParams) {
  const skip = Number(filters.skip),
    limit = Number(filters.limit);
  const params = new URLSearchParams({
    skip: String(Number.isSafeInteger(skip) && skip >= 0 ? skip : 0),
    limit: String(Number.isSafeInteger(limit) && limit >= 1 ? Math.min(limit, 100) : 15)
  });
  if (filters.filter.trim()) params.set('filter', filters.filter.trim());
  if (filters.type === 'credit' || filters.type === 'debit') params.set('type', filters.type);
  return params;
}
