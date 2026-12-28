export function readListPagination(
  params: Pick<URLSearchParams, 'get'>,
  sizes: readonly number[],
  defaultSize: number
) {
  const rawPage = Number(params.get('page')),
    rawSize = Number(params.get('limit'));
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const pageSize = sizes.includes(rawSize)
    ? rawSize
    : sizes.includes(defaultSize)
      ? defaultSize
      : (sizes[0] ?? defaultSize);
  return { page, pageSize, skip: (page - 1) * pageSize };
}
export function updateListParams(
  current: string,
  patch: Record<string, string | number>,
  resetPage = true
) {
  const next = new URLSearchParams(current);
  for (const [key, value] of Object.entries(patch)) {
    if (value === '') next.delete(key);
    else next.set(key, String(value));
  }
  if (resetPage) next.delete('page');
  return next.toString();
}
