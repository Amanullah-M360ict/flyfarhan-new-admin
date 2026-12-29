import type { SupportListParams } from './types';
export const supportDefaults = { filter: '' };
export function supportParams(filters: SupportListParams) {
  const skip = Number(filters.skip),
    limit = Number(filters.limit);
  const params = new URLSearchParams({
    skip: String(Number.isSafeInteger(skip) && skip >= 0 ? skip : 0),
    limit: String(Number.isSafeInteger(limit) && limit >= 1 ? Math.min(limit, 100) : 20)
  });
  if (filters.filter.trim()) params.set('filter', filters.filter.trim());
  return params;
}
export function supportId(value: string | null) {
  if (!value || !/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}
