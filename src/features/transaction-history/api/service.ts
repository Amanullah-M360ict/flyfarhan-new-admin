import { apiClient } from '@/lib/api-client';
import type { TransactionListParams, TransactionsResponse } from './types';
import { buildTransactionParams } from './list-params';
export async function getTransactions(filters: TransactionListParams, signal?: AbortSignal) {
  const result = await apiClient<TransactionsResponse>(
    '/transaction-history?' + buildTransactionParams(filters),
    { signal }
  );
  if (!result.success) throw new Error(result.message || 'Unable to load transactions');
  if (!Array.isArray(result.data)) throw new Error('Invalid transaction history response');
  return result;
}
