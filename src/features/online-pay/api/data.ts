import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
export async function onlineDepositsResponse(request: Request) {
  try {
    const response = await backendFetch('/admin/accounts-and-deposits/online-deposit', {
      headers: { Accept: 'application/json' },
      signal: request.signal
    });
    const result = await response.json().catch(() => null);
    return Response.json(result ?? { success: false, message: 'Invalid online deposit response' }, {
      status: result ? response.status : 502,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json(
      { success: false, message: 'Online deposits service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
