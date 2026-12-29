import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { commissionEndpoint } from './policy';
import { mutationSchema } from '../schema';
export async function commissionResponse(request: Request, part = '') {
  const endpoint = commissionEndpoint(part, request.method, new URL(request.url).search);
  if (!endpoint)
    return Response.json(
      { success: false, message: 'Unknown commission operation' },
      { status: 404 }
    );
  let body: BodyInit | undefined;
  const headers = new Headers({ Accept: 'application/json' });
  if (request.method !== 'GET' && request.method !== 'DELETE') {
    if (part === 'vendors') {
      const form = await request.formData().catch(() => null),
        name = form?.get('name'),
        logo = form?.get('logo');
      if (
        !form ||
        typeof name !== 'string' ||
        !name.trim() ||
        (logo !== null &&
          (!(logo instanceof File) || !logo.type.startsWith('image/') || !logo.size))
      )
        return Response.json(
          { success: false, message: 'Vendor name and a valid optional image are required' },
          { status: 400 }
        );
      const payload = new FormData();
      payload.set('name', name.trim());
      const code = form.get('vendor_code');
      if (typeof code === 'string' && code.trim()) payload.set('vendor_code', code.trim());
      if (logo instanceof File) payload.set('logo', logo);
      body = payload;
    } else {
      const result = mutationSchema(part, request.method).safeParse(
        await request.json().catch(() => null)
      );
      if (!result.success)
        return Response.json(
          { success: false, message: result.error.issues[0]?.message || 'Invalid commission data' },
          { status: 400 }
        );
      body = JSON.stringify(result.data);
      headers.set('Content-Type', 'application/json');
    }
  }
  try {
    const response = await backendFetch(endpoint, {
      method: request.method,
      body,
      headers,
      signal: request.signal
    });
    const result = await response.json().catch(() => null);
    return Response.json(
      result ?? { success: false, message: 'Invalid commission service response' },
      { status: result ? response.status : 502, headers: { 'Cache-Control': 'private, no-store' } }
    );
  } catch {
    return Response.json(
      { success: false, message: 'Commission service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
