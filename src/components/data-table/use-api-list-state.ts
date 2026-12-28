'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { readListPagination, updateListParams } from './list-state-utils';
export type ApiListState<F extends Record<string, string>> = {
  filters: F;
  defaults: F;
  page: number;
  pageSize: number;
  skip: number;
  pageSizes: readonly number[];
  setFilter: (key: keyof F & string, value: string) => void;
  setFilters: (patch: Partial<F>) => void;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  reset: () => void;
};
const defaultSizes = [20, 50, 100];
export function useApiListState<F extends Record<string, string>>(
  defaults: F,
  {
    pageSizes = defaultSizes,
    defaultPageSize = 20
  }: { pageSizes?: readonly number[]; defaultPageSize?: number } = {}
): ApiListState<F> {
  const router = useRouter(),
    params = useSearchParams();
  const pagination = readListPagination(params, pageSizes, defaultPageSize);
  const filters = Object.fromEntries(
    Object.entries(defaults).map(([key, value]) => [key, params.get(key) ?? value])
  ) as F;
  const write = (patch: Record<string, string | number>, resetPage = true) => {
    const query = updateListParams(params.toString(), patch, resetPage);
    router.replace(query ? '?' + query : '?', { scroll: false });
  };
  return {
    ...pagination,
    filters,
    defaults,
    pageSizes,
    setFilter: (key, value) => write({ [key]: value }),
    setFilters: (patch) =>
      write(
        Object.fromEntries(
          Object.entries(patch).filter((entry): entry is [string, string] => entry[1] !== undefined)
        )
      ),
    setPage: (page) => write({ page: Math.max(1, Math.floor(page)) }, false),
    setPageSize: (size) => {
      if (pageSizes.includes(size)) write({ limit: size });
    },
    reset: () => {
      const next = new URLSearchParams(params);
      for (const key of Object.keys(defaults)) next.delete(key);
      next.delete('page');
      next.delete('limit');
      router.replace(next.size ? '?' + next : '?', { scroll: false });
    }
  };
}
