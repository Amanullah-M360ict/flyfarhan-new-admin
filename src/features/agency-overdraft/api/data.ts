import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { createSchema, updateSchema } from '../schema';
export async function overdraftResponse(request: Request, id?: number) {
  const method = request.method;
  let endpoint = '/admin/overdraft';
  let body: string | undefined;
  if (method === 'GET') {
    const source = new URL(request.url).searchParams;
    const query = new URLSearchParams();
    const skip = Number(source.get('skip')),
      limit = Number(source.get('limit'));
    query.set('skip', String(Number.isSafeInteger(skip) && skip > 0 ? skip : 0));
    query.set(
      'limit',
      String(
        Number.isFinite(limit) && limit > 0 ? Math.max(1, Math.min(200, Math.floor(limit))) : 20
      )
    );
    for (const key of ['agency_id', 'status', 'type', 'from_date', 'to_date']) {
      const value = source.get(key)?.trim();
      if (value) query.set(key, value);
    }
    endpoint += '?' + query;
  } else {
    const raw = await request.json().catch(() => null);
    const parsed = (method === 'POST' ? createSchema : updateSchema).safeParse(raw);
    if (!parsed.success)
      return Response.json(
        { success: false, message: parsed.error.issues[0]?.message || 'Invalid overdraft data' },
        { status: 400 }
      );
    body = JSON.stringify(parsed.data);
    endpoint += method === 'POST' ? '/create' : '/' + id;
  }
  try {
    const response = await backendFetch(endpoint, {
      method,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body,
      signal: request.signal
    });
    if (response.status === 204)
      return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
    const result = await response.json().catch(() => null);
    return Response.json(result ?? { success: false, message: 'Unexpected overdraft response' }, {
      status: result ? response.status : 502,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json(
      { success: false, message: 'Overdraft service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
