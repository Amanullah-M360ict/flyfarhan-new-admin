import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
export async function partialsResponse(request: Request, part = '') {
  const method = request.method;
  if (!((method === 'GET' && !part) || (method === 'PATCH' && /^[1-9]\d*$/.test(part))))
    return Response.json(
      { success: false, message: 'Unknown partial ledger operation' },
      { status: 404 }
    );
  let endpoint: string, body: string | undefined;
  if (method === 'GET') {
    const input = new URL(request.url).searchParams;
    const skip = Number(input.get('skip') || 0),
      limit = Number(input.get('limit') || 15);
    const p = new URLSearchParams({
      skip: String(Number.isSafeInteger(skip) && skip >= 0 ? skip : 0),
      limit: String(Number.isSafeInteger(limit) && limit >= 1 ? Math.min(limit, 100) : 15),
      is_expired: 'false'
    });
    for (const key of ['due', 'last_date_from', 'last_date_to', 'agency_id']) {
      const value = input.get(key);
      if (value) p.set(key, value);
    }
    endpoint = '/admin/agency/partial-due-history?' + p;
  } else {
    const value = await request.json().catch(() => null);
    if (value?.is_expired !== true)
      return Response.json(
        { success: false, message: 'Confirm marking the invoice as expired' },
        { status: 400 }
      );
    endpoint = '/admin/agency/invoices/' + part;
    body = JSON.stringify({ is_expired: true });
  }
  try {
    const response = await backendFetch(endpoint, {
      method,
      body,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      signal: request.signal
    });
    const result = await response.json().catch(() => null);
    return Response.json(result ?? { success: false, message: 'Invalid partial ledger response' }, {
      status: result ? response.status : 502,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json(
      { success: false, message: 'Partial ledger service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
