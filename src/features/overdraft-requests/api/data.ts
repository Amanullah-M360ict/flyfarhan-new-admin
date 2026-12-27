import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { requestSchema } from '../schema';
export async function requestResponse(request: Request, id?: number) {
  if (request.method === 'GET' && new URL(request.url).searchParams.get('all') === 'true')
    return allRequestsResponse(request);
  let path = '/admin/overdraft/requests',
    body: string | undefined;
  if (request.method === 'PATCH') {
    const parsed = requestSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      return Response.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid request data' },
        { status: 400 }
      );
    path += '/' + id;
    body = JSON.stringify(parsed.data);
  } else {
    const params = new URL(request.url).searchParams;
    const skip = Number(params.get('skip')),
      limit = Number(params.get('limit'));
    path +=
      '?' +
      new URLSearchParams({
        skip: String(Number.isSafeInteger(skip) && skip > 0 ? skip : 0),
        limit: String(
          Number.isFinite(limit) && limit > 0 ? Math.max(1, Math.min(200, Math.floor(limit))) : 20
        )
      });
  }
  try {
    const response = await backendFetch(path, {
      method: request.method,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body,
      signal: request.signal
    });
    if (response.status === 204)
      return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
    const result = await response.json().catch(() => null);
    return Response.json(
      result ?? { success: false, message: 'Unexpected overdraft request response' },
      { status: result ? response.status : 502, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json(
      { success: false, message: 'Overdraft requests unavailable. Please retry.' },
      { status: 503 }
    );
  }
}

// The original backend documents pagination only. Read complete batches for
// filtering so that matches on later pages and filtered totals stay accurate.
async function allRequestsResponse(request: Request) {
  const records = new Map<number, import('./types').OverdraftRequest>();
  const size = 200;
  let skip = 0;
  try {
    while (true) {
      const response = await backendFetch(
        '/admin/overdraft/requests?skip=' + skip + '&limit=' + size,
        { signal: request.signal }
      );
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success)
        return Response.json(result ?? { success: false, message: 'Unable to load requests' }, {
          status: result ? response.status : 502,
          headers: { 'Cache-Control': 'no-store' }
        });
      if (!Array.isArray(result.data)) throw new Error('Invalid request list');
      const batch = result.data as import('./types').OverdraftRequest[];
      const total = result.total == null ? null : Number(result.total);
      const before = records.size;
      for (const record of batch) records.set(record.id, record);
      const hasTotal = total !== null && Number.isFinite(total) && total >= 0;
      if (hasTotal && records.size >= total) break;
      if (!batch.length || records.size === before) {
        if (hasTotal && records.size < total) throw new Error('Incomplete request list');
        break;
      }
      if (!hasTotal && batch.length < size) break;
      skip += batch.length;
    }
    return Response.json(
      { success: true, data: [...records.values()], total: records.size },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json(
      { success: false, message: 'Unable to load all requests for filtering. Please retry.' },
      { status: 503 }
    );
  }
}
