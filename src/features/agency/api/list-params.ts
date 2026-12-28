export function buildAgencyListParams(
  filters: import('./types').AgencyListParams,
  canList: boolean
) {
  const params = new URLSearchParams({
    skip: String((filters.page - 1) * filters.limit),
    limit: String(filters.limit)
  });
  if (filters.q.trim()) params.set('name', filters.q.trim());
  if (canList) {
    if (filters.status)
      params.set(
        filters.status === '0' || filters.status === '1' ? 'status' : 'is_registration_request',
        filters.status
      );
    if (filters.type) params.set('order_by', filters.type);
    if (filters.reputation) params.set('order_type', filters.reputation);
  }
  return params;
}
