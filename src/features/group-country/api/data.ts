import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';

const countryEndpoint = '/admin/group-fare/country';

export async function groupCountryResponse(request: Request, part = '') {
  const method = request.method;
  const endpoint =
    (method === 'GET' || method === 'POST') && !part
      ? countryEndpoint
      : method === 'PATCH' && /^[1-9]\d*$/.test(part)
        ? countryEndpoint + '/' + part
        : undefined;

  if (!endpoint) {
    return Response.json(
      { success: false, message: 'Unknown group country operation' },
      { status: 404 }
    );
  }

  try {
    const response = await backendFetch(endpoint, {
      method,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: method === 'POST' || method === 'PATCH' ? await request.text() : undefined,
      signal: request.signal
    });
    const result = await response.json().catch(() => null);
    return Response.json(result ?? { success: false, message: 'Invalid group country response' }, {
      status: result ? response.status : 502,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json(
      { success: false, message: 'Group country service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}