import { supportReplyPayload } from './reply-payload';
import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { supportParams, supportId } from './list-params';
export async function supportResponse(request: Request, part = '') {
  const id = supportId(part),
    method = request.method;
  if (!((method === 'GET' && (!part || id !== null)) || (method === 'POST' && id !== null)))
    return Response.json({ success: false, message: 'Unknown support operation' }, { status: 404 });
  let body: FormData | undefined;
  if (method === 'POST') {
    const input = await request.formData().catch(() => null);
    const message = input?.get('message'),
      file = input?.get('file');
    if (
      typeof message !== 'string' ||
      (!message.trim() && !(file instanceof File && file.size > 0))
    )
      return Response.json(
        { success: false, message: 'Enter a message or attach a file' },
        { status: 400 }
      );
    body = supportReplyPayload(message, file instanceof File ? file : null);
  }
  const input = new URL(request.url).searchParams;
  const endpoint =
    '/admin/booking-service' +
    (id !== null
      ? '/' + id
      : '?' +
        supportParams({
          filter: input.get('filter') || '',
          skip: Number(input.get('skip') || 0),
          limit: Number(input.get('limit') || 20)
        }));
  try {
    const response = await backendFetch(endpoint, {
      method,
      body,
      headers: { Accept: 'application/json' },
      signal: request.signal
    });
    const result = await response.json().catch(() => null);
    return Response.json(
      result ?? { success: false, message: 'Invalid booking support response' },
      { status: result ? response.status : 502, headers: { 'Cache-Control': 'private, no-store' } }
    );
  } catch {
    return Response.json(
      { success: false, message: 'Booking support unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
