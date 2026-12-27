import { backendFetch } from '@/lib/auth/backend-fetch';
type Context = { params: Promise<{ parts?: string[] }> };
const lookups: Record<string, string> = {
  commissions: '/admin/commission-set',
  markups: '/admin/hotel-markup-set',
  staff: '/admin/administration/admin'
};
async function forward(request: Request, context: Context) {
  const path = ((await context.params).parts ?? []).join('/');
  const method = request.method;
  let endpoint: string | undefined;
  if (method === 'GET') {
    if (!path || /^\d+$/.test(path)) endpoint = '/admin/agency' + (path ? '/' + path : '');
    else if (Object.hasOwn(lookups, path)) endpoint = lookups[path];
  } else if (method === 'POST' && ['', 'user', 'deposit', 'login', 'download'].includes(path))
    endpoint =
      path === 'download'
        ? '/admin/agency/download/all-agencies-info'
        : '/admin/agency' + (path ? '/' + path : '');
  else if (method === 'POST' && path === 'otp') endpoint = '/common/send-email-otp/admin';
  else if (method === 'POST' && /^user\/\d+\/reset-password$/.test(path))
    endpoint = '/admin/agency/' + path;
  else if (method === 'PATCH' && /^(?:\d+|user\/\d+)$/.test(path))
    endpoint = '/admin/agency/' + path;
  else if (method === 'DELETE' && /^\d+$/.test(path)) endpoint = '/admin/agency/' + path;
  if (!endpoint)
    return Response.json({ success: false, message: 'Unknown agency operation' }, { status: 404 });
  try {
    if (path === 'login') {
      const profile = await backendFetch('/admin/profile');
      if (!profile.ok) return profile;
      const result = await profile.json();
      if (result.data?.permissions?.role_name !== 'Super Admin')
        return Response.json(
          { success: false, message: 'Agency login requires Super Admin access' },
          { status: 403 }
        );
    }
    const headers = new Headers({
      Accept: path === 'download' ? 'application/pdf,text/csv' : 'application/json'
    });
    const multipart = request.headers.get('content-type')?.includes('multipart/form-data');
    let body: BodyInit | undefined;
    if (method !== 'GET' && method !== 'DELETE') {
      if (multipart) body = await request.formData();
      else {
        body = (await request.text()) || undefined;
        headers.set('Content-Type', request.headers.get('content-type') || 'application/json');
      }
    }
    const response = await backendFetch(
      endpoint + (method === 'GET' || path === 'download' ? new URL(request.url).search : ''),
      { method, headers, body }
    );
    if (path === 'download' && response.ok) {
      const type = new URL(request.url).searchParams.get('download_type') === 'csv' ? 'csv' : 'pdf';
      return new Response(response.body, {
        headers: {
          'Content-Type':
            response.headers.get('Content-Type') ||
            (type === 'csv' ? 'text/csv' : 'application/pdf'),
          'Content-Disposition': `attachment; filename="agency-report.${type}"`,
          'Cache-Control': 'no-store'
        }
      });
    }
    if (response.status === 204)
      return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
    const data = await response.json().catch(() => null);
    return Response.json(data ?? { success: false, message: 'Unexpected agency response' }, {
      status: data ? response.status : 502,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json(
      { success: false, message: 'Agency service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
export const GET = forward;
export const POST = forward;
export const PATCH = forward;
export const DELETE = forward;
