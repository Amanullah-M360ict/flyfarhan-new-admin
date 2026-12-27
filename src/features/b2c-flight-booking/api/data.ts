import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
export async function b2cResponse(request: Request, parts: string[]) {
  const path = parts.join('/'),
    method = request.method,
    root = '/admin/btoc/flight-booking';
  let endpoint: string | undefined;
  if (method === 'GET') {
    if (!path || /^\d+$/.test(path)) endpoint = root + (path ? '/' + path : '');
    else if (path === 'staff') endpoint = '/admin/administration/admin';
    else if (path === 'providers') endpoint = '/admin/flight-api';
  } else if (method === 'POST' && /^\d+(?:\/(assign-staff|split-pnr-new-booking))?$/.test(path))
    endpoint = root + '/' + path;
  else if (method === 'DELETE' && /^\d+$/.test(path)) endpoint = root + '/' + path;
  if (!endpoint)
    return Response.json(
      { success: false, message: 'Unknown B2C booking operation' },
      { status: 404 }
    );
  try {
    const response = await backendFetch(
      endpoint + (method === 'GET' ? new URL(request.url).search : ''),
      {
        method,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: method === 'POST' ? (await request.text()) || undefined : undefined,
        signal: request.signal
      }
    );
    if (response.status === 204)
      return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
    const result = await response.json().catch(() => null);
    return Response.json(result ?? { success: false, message: 'Unexpected booking response' }, {
      status: result ? response.status : 502,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json(
      { success: false, message: 'B2C booking service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
