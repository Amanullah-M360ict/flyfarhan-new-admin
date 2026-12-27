import { backendFetch } from '@/lib/auth/backend-fetch';
type Context = { params: Promise<{ parts?: string[] }> };
async function forward(request: Request, context: Context) {
  const path = ((await context.params).parts ?? []).join('/');
  const method = request.method;
  let endpoint: string | undefined;
  if (method === 'GET' && !path) endpoint = '/admin/b2b/flight-booking/status-change';
  if (method === 'GET' && /^\d+\/\d+\/external-history$/.test(path)) {
    const [booking, id] = path.split('/');
    endpoint = `/admin/b2b/flight-booking/${booking}/status-change/${id}/external-history`;
  }
  if (
    (method === 'POST' && /^\d+\/\d+\/(process|complete|assign)$/.test(path)) ||
    (method === 'PATCH' && /^\d+\/\d+\/external-status$/.test(path))
  ) {
    const [booking, id, action] = path.split('/');
    endpoint = `/admin/b2b/flight-booking/${booking}/status-change/${id}/${action}`;
  }
  if (method === 'POST' && /^\d+\/split-pnr-new-booking$/.test(path))
    endpoint = '/admin/b2b/flight-booking/' + path;
  if (!endpoint)
    return Response.json({ success: false, message: 'Unknown request operation' }, { status: 404 });
  try {
    const response = await backendFetch(
      endpoint + (method === 'GET' ? new URL(request.url).search : ''),
      {
        method,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: method === 'GET' ? undefined : await request.text()
      }
    );
    if (response.status === 204) return Response.json({ success: true });
    const data = await response.json().catch(() => null);
    return Response.json(data ?? { success: false, message: 'Unexpected service response' }, {
      status: data ? response.status : 502,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json(
      { success: false, message: 'Request service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
export const GET = forward;
export const POST = forward;
export const PATCH = forward;
