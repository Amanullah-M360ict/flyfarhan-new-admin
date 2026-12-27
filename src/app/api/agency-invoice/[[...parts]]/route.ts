import { backendFetch } from '@/lib/auth/backend-fetch';

type Context = { params: Promise<{ parts?: string[] }> };
const root = '/admin/agency/invoices';

function failure(message: string, status: number) {
  return Response.json(
    { success: false, message },
    { status, headers: { 'Cache-Control': 'no-store' } }
  );
}

async function forward(request: Request, context: Context) {
  const parts = (await context.params).parts ?? [];
  const [id, action] = parts;
  const validId = !!id && /^\d+$/.test(id) && Number.isSafeInteger(Number(id)) && Number(id) > 0;
  const method = request.method;
  let endpoint: string;
  let payload: object | undefined;
  if (method === 'GET' && !parts.length) {
    const input = new URL(request.url).searchParams;
    const requestedSkip = Number(input.get('skip') || 0);
    const skip = Number.isSafeInteger(requestedSkip) ? Math.max(0, requestedSkip) : 0;
    const limit = Math.min(100, Math.max(1, Math.floor(Number(input.get('limit')) || 20)));
    const params = new URLSearchParams({ skip: String(skip), limit: String(limit) });
    const due = input.get('due'),
      agencyId = input.get('agency_id');
    if (due === 'true' || due === 'false') params.set('due', due);
    if (agencyId && /^\d+$/.test(agencyId)) params.set('agency_id', agencyId);
    endpoint = root + '?' + params;
  } else if (method === 'GET' && validId && parts.length === 1) {
    endpoint = root + '/' + id;
  } else if (method === 'PATCH' && validId && parts.length === 1) {
    const body = await request.json().catch(() => null);
    const date = body?.due_clear_last_date;
    if (
      typeof date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(date) ||
      Number.isNaN(Date.parse(date))
    ) {
      return failure('Select a valid due-clear date and time.', 400);
    }
    endpoint = root + '/' + id;
    payload = { due_clear_last_date: date };
  } else if (method === 'POST' && validId && parts.length === 2 && action === 'clear') {
    const body = await request.json().catch(() => null);
    const amount = body?.amount_to_be_cleared;
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0)
      return failure('Enter a valid payment amount.', 400);
    endpoint = '/admin/payment/invoices/' + id + '/clear';
    payload = { amount_to_be_cleared: amount };
    // Read the latest balance before making the payment. The backend remains authoritative.
    try {
      const invoiceResponse = await backendFetch(root + '/' + id);
      const invoice = await invoiceResponse.json().catch(() => null);
      if (!invoiceResponse.ok || !invoice?.success || !invoice.data) {
        return Response.json(
          invoice ?? { success: false, message: 'Unable to verify invoice balance.' },
          {
            status: invoiceResponse.ok ? 502 : invoiceResponse.status,
            headers: { 'Cache-Control': 'no-store' }
          }
        );
      }
      const due = Number(invoice.data.due);
      if (invoice.data.is_active === false || !Number.isFinite(due) || amount > due)
        return failure(
          'Payment exceeds the current payable balance or the invoice is inactive. Refresh the invoice and try again.',
          400
        );
    } catch {
      return failure('Unable to verify invoice balance. Please retry.', 503);
    }
  } else return failure('Unknown invoice operation.', 404);

  try {
    const response = await backendFetch(endpoint, {
      method,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: payload === undefined ? undefined : JSON.stringify(payload)
    });
    if (response.status === 204)
      return Response.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
    const body = await response.json().catch(() => null);
    return Response.json(body ?? { success: false, message: 'Unexpected invoice response.' }, {
      status: body ? response.status : 502,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return failure('Invoice service unavailable. Please retry.', 503);
  }
}

export const GET = forward;
export const PATCH = forward;
export const POST = forward;
