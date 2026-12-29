const id = '[1-9]\\d*';
export function commissionEndpoint(part: string, method: string, search = '') {
  const p = new URLSearchParams(search),
    query = new URLSearchParams();
  if (part === '' && ['GET', 'POST'].includes(method)) return '/admin/commission-set';
  if (new RegExp('^' + id + '$').test(part) && ['GET', 'PUT'].includes(method))
    return '/admin/commission-set/' + part;
  if (part === 'vendors' && ['GET', 'POST'].includes(method)) return '/admin/flight-api';
  if (new RegExp('^vendors/' + id + '$').test(part) && method === 'PATCH')
    return '/admin/flight-api/' + part.split('/')[1];
  if (part === 'balance' && method === 'GET') return '/admin/flight-api/balance';
  if (['blocks', 'preferences'].includes(part) && method === 'POST')
    return '/admin/' + (part === 'blocks' ? 'airlines-block' : 'airlines-preference');
  if (part === 'assign' && method === 'POST') return '/admin/flight-api/set/commission';
  const parts = part.split('/'),
    resource = parts[0],
    parent = parts[1],
    child = parts[2];
  if (!new RegExp('^' + id + '$').test(parent || '')) return null;
  if (resource === 'airlines' && parts.length === 2 && ['GET', 'POST'].includes(method))
    return (
      '/admin/flight-api/set/commission/' +
      parent +
      (method === 'GET' ? '?limit=' + Number.MAX_SAFE_INTEGER : '')
    );
  if (resource === 'routes') {
    if (parts.length === 2 && method === 'GET')
      return '/admin/route-config/set-commission/' + parent;
    if (
      parts.length === 4 &&
      parts[2] === 'batch' &&
      new RegExp('^' + id + '$').test(parts[3]) &&
      method === 'POST'
    )
      return '/admin/route-config/set-commission/batch/' + parent + '/' + parts[3];
    if (
      parts.length === 3 &&
      new RegExp('^' + id + '$').test(child) &&
      ['PATCH', 'DELETE'].includes(method)
    )
      return '/admin/route-config/set-commission/' + parent + '/route/' + child;
  }
  if (resource === 'blocks' && parts.length === 2 && ['GET', 'PATCH', 'DELETE'].includes(method))
    return '/admin/airlines-block/' + (method === 'GET' ? 'set-flight-api/' : '') + parent;
  if (
    resource === 'preferences' &&
    parts.length === 2 &&
    ['GET', 'PATCH', 'DELETE'].includes(method)
  ) {
    if (method !== 'GET') return '/admin/airlines-preference/' + parent;
    query.set('dynamic_fare_supplier_id', parent);
    query.set('status', p.get('status') === 'false' ? 'false' : 'true');
    if (['PREFERRED', 'BLOCKED'].includes(p.get('pref_type') || ''))
      query.set('pref_type', p.get('pref_type')!);
    return '/admin/airlines-preference?' + query;
  }
  if (
    resource === 'tax' &&
    parts.length >= 2 &&
    parts.length <= 3 &&
    (!child || new RegExp('^' + id + '$').test(child)) &&
    (!child ? ['GET', 'POST'] : ['GET', 'PATCH', 'DELETE']).includes(method)
  ) {
    const path =
      '/admin/flight-api/set/commission/' + parent + '/tax-rules' + (child ? '/' + child : '');
    if (method !== 'GET' || child) return path;
    const skip = Number(p.get('skip') || 0),
      limit = Number(p.get('limit') || 20);
    query.set('skip', String(Number.isSafeInteger(skip) && skip >= 0 ? skip : 0));
    query.set(
      'limit',
      String(Number.isSafeInteger(limit) && limit >= 1 ? Math.min(limit, 100) : 20)
    );
    for (const key of ['airline', 'tax_code', 'route_type', 'status']) {
      const value = p.get(key);
      if (value) query.set(key, value);
    }
    return path + '?' + query;
  }
  return null;
}
