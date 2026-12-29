import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { depositDecisionSchema, depositOtpSchema } from '../schema';
const base = '/admin/agency/deposit-requests';
export async function depositResponse(request: Request, part = '') {
  const method = request.method;
  const report = method === 'GET' && part === 'download',
    otp = method === 'POST' && part === 'otp';
  if (
    !(
      (method === 'GET' && (!part || report)) ||
      otp ||
      (method === 'PATCH' && /^[1-9]\d*$/.test(part))
    )
  )
    return Response.json(
      { success: false, message: 'Unknown deposit request operation' },
      { status: 404 }
    );
  let body: string | undefined;
  if (method !== 'GET') {
    const value = await request.json().catch(() => null);
    if (otp) {
      const parsed = depositOtpSchema.safeParse(value);
      if (!parsed.success)
        return Response.json(
          { success: false, message: 'Choose email or SMS for OTP' },
          { status: 400 }
        );
      body = JSON.stringify({ type: 'agency_deposit_request', bySMS: parsed.data.bySMS });
    } else {
      const parsed = depositDecisionSchema.safeParse(value);
      if (!parsed.success)
        return Response.json(
          { success: false, message: parsed.error.issues[0]?.message || 'Invalid deposit update' },
          { status: 400 }
        );
      body = JSON.stringify(parsed.data);
    }
  }
  const query = new URLSearchParams();
  if (method === 'GET') {
    const source = new URL(request.url).searchParams;
    for (const key of report
      ? ['last_date_from', 'last_date_to', 'deposited_to_acc_ref']
      : [
          'skip',
          'limit',
          'deposit_type',
          'status',
          'agency_id',
          'last_date_from',
          'last_date_to',
          'deposited_to_acc_ref'
        ]) {
      const value = source.get(key);
      if (value) query.set(key, value);
    }
  }
  try {
    const response = await backendFetch(
      (otp ? '/common/send-email-otp/admin' : base + (part ? '/' + part : '')) +
        (query.size ? '?' + query : ''),
      {
        method,
        body,
        headers: {
          Accept: report
            ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/json'
            : 'application/json',
          'Content-Type': 'application/json'
        },
        signal: request.signal
      }
    );
    if (
      report &&
      response.ok &&
      !response.headers.get('Content-Type')?.includes('application/json')
    )
      return new Response(response.body, {
        status: response.status,
        headers: {
          'Content-Type':
            response.headers.get('Content-Type') ||
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition':
            response.headers.get('Content-Disposition') ||
            'attachment; filename="deposit-report.xlsx"',
          'Cache-Control': 'private, no-store'
        }
      });
    const result = await response.json().catch(() => null);
    return Response.json(
      result ?? { success: false, message: 'Invalid deposit service response' },
      { status: result ? response.status : 502, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json(
      { success: false, message: 'Deposit service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
