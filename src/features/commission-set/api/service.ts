import { apiClient } from '@/lib/api-client';
import type { Envelope, MutationInput } from './types';
export async function readCommission<T>(path: string, signal?: AbortSignal) {
  const result = await apiClient<Envelope<T>>('/commission-set' + (path ? '/' + path : ''), {
    signal
  });
  if (!result.success) throw new Error(result.message || 'Unable to load commission data');
  if (result.data === undefined || result.data === null)
    throw new Error('Commission data unavailable');
  const resource = path.split('?')[0];
  const isArray =
    resource === '' ||
    resource === 'vendors' ||
    /^(airlines|routes|blocks|preferences)\/\d+$/.test(resource) ||
    /^tax\/\d+$/.test(resource);
  if (isArray && !Array.isArray(result.data)) throw new Error('Invalid commission list response');
  return result;
}
export async function mutateCommission(input: MutationInput) {
  const result = await apiClient<Envelope<unknown>>(
    '/commission-set' + (input.path ? '/' + input.path : ''),
    {
      method: input.method,
      body:
        input.body instanceof FormData
          ? input.body
          : input.body === undefined
            ? undefined
            : JSON.stringify(input.body)
    }
  );
  if (!result.success) throw new Error(result.message || 'Unable to save commission data');
  return result;
}
