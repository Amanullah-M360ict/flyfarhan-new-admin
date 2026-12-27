import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { hotelStatuses } from './types';
export async function hotelResponse(request: Request, id?: number) {
  const method = request.method;
  if (method === 'PUT' && !id)
    return Response.json({ success: false, message: 'Booking ID is required' }, { status: 400 });
  let body: string | undefined;
  if (method === 'PUT') {
    const value = await request.json().catch(() => null);
    if (!hotelStatuses.some((status) => status === value?.status))
      return Response.json(
        { success: false, message: 'Choose a valid booking status' },
        { status: 400 }
      );
    body = JSON.stringify({ status: value.status });
  }
  const params = new URL(request.url).searchParams;
  const query = new URLSearchParams();
  if (!id) {
    const skip = Number(params.get('skip'));
    query.set('skip', String(Number.isSafeInteger(skip) && skip > 0 ? skip : 0));
    const limit = Math.floor(Number(params.get('limit')) || 20);
    query.set('limit', String(Math.min(200, Math.max(1, limit))));
  }
  try {
    const response = await backendFetch(
      '/admin/b2b/hotel/booking' + (id ? '/' + id : '?' + query),
      {
        method,
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body,
        signal: request.signal
      }
    );
    if (response.status === 204)
      return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
    const result = await response.json().catch(() => null);
    return Response.json(
      result ?? { success: false, message: 'Unexpected hotel booking response' },
      { status: result ? response.status : 502, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json(
      { success: false, message: 'Hotel booking service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
