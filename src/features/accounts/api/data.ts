import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
const endpoint = '/admin/accounts-and-deposits/accounts';
export async function accountsResponse(request: Request, part = '') {
  const method = request.method;
  if (
    !(
      (!part && (method === 'GET' || method === 'POST')) ||
      (method === 'PATCH' && /^[1-9]\d*$/.test(part))
    )
  )
    return Response.json(
      { success: false, message: 'Unknown accounts operation' },
      { status: 404 }
    );
  let body: FormData | undefined;
  if (method !== 'GET') {
    try {
      body = await request.formData();
    } catch {
      return Response.json(
        { success: false, message: 'Submit account details as multipart form data' },
        { status: 400 }
      );
    }
    for (const name of ['logo', 'qr_code']) {
      const file = body.get(name);
      if (
        file !== null &&
        (!(file instanceof File) ||
          !file.type.startsWith('image/') ||
          file.size === 0 ||
          file.size > 5 * 1024 * 1024)
      )
        return Response.json(
          { success: false, message: 'Choose an image up to 5 MB for ' + name.replace('_', ' ') },
          { status: 400 }
        );
    }
  }
  const search = new URLSearchParams();
  if (method === 'GET') {
    const incoming = new URL(request.url).searchParams;
    for (const key of ['skip', 'limit', 'filter', 'type']) {
      const value = incoming.get(key);
      if (value !== null) search.set(key, value);
    }
  }
  try {
    const response = await backendFetch(
      endpoint + (part ? '/' + part : '') + (search.size ? '?' + search : ''),
      { method, body, headers: { Accept: 'application/json' }, signal: request.signal }
    );
    const result = await response.json().catch(() => null);
    return Response.json(result ?? { success: false, message: 'Invalid accounts response' }, {
      status: result ? response.status : 502,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json(
      { success: false, message: 'Accounts service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
