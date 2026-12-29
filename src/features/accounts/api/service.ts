import { apiClient } from '@/lib/api-client';
import type { Account, AccountsResponse, AccountsListParams } from './types';
import { buildAccountsListParams } from './list-params';
async function accountsRequest<T>(path: string, options?: RequestInit) {
  const result = await apiClient<AccountsResponse<T>>('/accounts' + path, options);
  if (!result.success) throw new Error(result.message || 'Account request failed');
  return result;
}
export const getAccounts = (filters: AccountsListParams, signal?: AbortSignal) =>
  accountsRequest<Account[]>('?' + buildAccountsListParams(filters), { signal });
export const saveAccount = ({ id, payload }: { id?: number; payload: FormData }) =>
  accountsRequest<void>(id ? '/' + id : '', { method: id ? 'PATCH' : 'POST', body: payload });
