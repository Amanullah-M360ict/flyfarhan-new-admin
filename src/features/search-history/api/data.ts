import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
export async function searchHistoryResponse(request: Request, statistics = false) {
  try {
    const incoming = new URL(request.url).searchParams;
    const query = new URLSearchParams();
    if (!statistics) {
      const requestedSkip = Number(incoming.get('skip'));
      const skip = Number.isSafeInteger(requestedSkip) && requestedSkip > 0 ? requestedSkip : 0;
      const limit = Math.min(200, Math.max(1, Math.floor(Number(incoming.get('limit')) || 20)));
      query.set('skip', String(skip));
      query.set('limit', String(limit));
      const filter = incoming.get('filter')?.trim();
      if (filter) query.set('filter', filter);
    }
    const response = await backendFetch(
      '/admin/administration/search-history/btob' + (statistics ? '/statistics' : '?' + query),
      { signal: request.signal }
    );
    const result = await response.json().catch(() => null);
    return Response.json(
      result ?? { success: false, message: 'Unexpected search history response' },
      { status: result ? response.status : 502, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json(
      { success: false, message: 'Search history unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
