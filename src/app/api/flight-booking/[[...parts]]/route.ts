import { backendFetch } from '@/lib/auth/backend-fetch';

type Context = { params: Promise<{ parts?: string[] }> };
const root = '/admin/b2b/flight-booking';
const lookupPaths: Record<string, string> = {
  providers: '/admin/flight-api',
  staff: '/admin/administration/admin',
  agencies: '/admin/agency',
  airports: '/common/airport',
  airlines: '/common/airlines'
};

async function forward(request: Request, context: Context) {
  const parts = (await context.params).parts ?? [];
  const path = parts.join('/');
  const method = request.method;
  let endpoint: string | undefined;
  if (method === 'GET') {
    if (!path || /^\d+$/.test(path) || /^failed(?:\/\d+)?$/.test(path))
      endpoint = root + (path ? '/' + path : '');
    else if (/^agencies\/\d+$/.test(path)) endpoint = '/admin/agency/' + parts[1];
    else if (parts.length === 1 && Object.hasOwn(lookupPaths, path)) endpoint = lookupPaths[path];
  } else if (
    method === 'POST' &&
    /^(?:manual-booking|pnr-details|\d+(?:\/(?:assign-staff|refresh|fare-reload|ticket-pdf\/send))?)$/.test(
      path
    )
  ) {
    endpoint = root + '/' + path;
  } else if (method === 'DELETE' && /^\d+$/.test(path)) {
    endpoint = root + '/' + path;
  }
  if (!endpoint)
    return Response.json({ success: false, message: 'Unknown booking operation' }, { status: 404 });
  try {
    const query = new URL(request.url).search;
    const response = await backendFetch(endpoint + (method === 'GET' ? query : ''), {
      method,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: method === 'POST' ? (await request.text()) || undefined : undefined
    });
    if (response.status === 204)
      return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
    const body = await response.json().catch(() => null);
    return Response.json(body ?? { success: false, message: 'Unexpected booking response' }, {
      status: body ? response.status : 502,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json(
      { success: false, message: 'Booking service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}

export const GET = forward;
export const POST = forward;
export const DELETE = forward;
