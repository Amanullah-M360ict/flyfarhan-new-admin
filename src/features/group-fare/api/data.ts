import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
export async function groupFareResponse(request: Request, part = '') {
  const paths: Record<string, string> = {
    countries: '/admin/group-fare/country',
    agencies: '/admin/agency',
    vendors: '/admin/flight-api',
    flights: '/admin/group-fare/flight',
    airports: '/common/airport',
    airlines: '/common/airlines'
  };
  let endpoint: string | undefined;
  const method = request.method;
  if (method === 'GET') {
    if (!part) endpoint = '/admin/group-fare';
    else if (/^\d+\/(v2|booking)$/.test(part)) endpoint = '/admin/group-fare/' + part;
    else if (part === 'report/active/download' || /^\d+\/report\/download$/.test(part))
      endpoint = '/admin/group-fare/' + part;
    else endpoint = paths[part];
  } else if (method === 'POST' && ['', 'clone', 'booking-hold'].includes(part))
    endpoint = '/admin/group-fare' + (part ? '/' + part : '');
  else if (method === 'PATCH' && (!part || /^\d+$/.test(part)))
    endpoint = '/admin/group-fare' + (part ? '/' + part : '');
  if (!endpoint)
    return Response.json(
      { success: false, message: 'Unknown group fare operation' },
      { status: 404 }
    );
  try {
    const response = await backendFetch(
      endpoint + (request.method === 'GET' ? new URL(request.url).search : ''),
      {
        method: request.method,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: ['POST', 'PATCH'].includes(request.method) ? await request.text() : undefined,
        signal: request.signal
      }
    );
    if (part.endsWith('/download') && response.ok) {
      return new Response(response.body, {
        headers: {
          'Content-Type': response.headers.get('Content-Type') || 'text/csv',
          'Content-Disposition':
            response.headers.get('Content-Disposition') ||
            'attachment; filename="group-fare-report.csv"',
          'Cache-Control': 'private, no-store'
        }
      });
    }
    const result = await response.json().catch(() => null);
    return Response.json(result ?? { success: false, message: 'Invalid group fare response' }, {
      status: result ? response.status : 502,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json(
      { success: false, message: 'Group fare service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
