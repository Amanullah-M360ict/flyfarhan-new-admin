import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { buildTransactionParams } from './list-params';
export async function transactionsResponse(request: Request) {
  const input = new URL(request.url).searchParams;
  const params = buildTransactionParams({
    filter: input.get('filter') || '',
    type: input.get('type') || '',
    skip: Number(input.get('skip') || 0),
    limit: Number(input.get('limit') || 15)
  });
  try {
    const response = await backendFetch('/admin/agency/transaction?' + params, {
      headers: { Accept: 'application/json' },
      signal: request.signal
    });
    const result = await response.json().catch(() => null);
    return Response.json(
      result ?? { success: false, message: 'Invalid transaction history response' },
      {
        status: result ? response.status : 502,
        headers: { 'Cache-Control': 'private, no-store' }
      }
    );
  } catch {
    return Response.json(
      { success: false, message: 'Transaction history unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
