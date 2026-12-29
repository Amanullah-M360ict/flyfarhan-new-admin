import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { dhakaDate } from '@/features/overview/utils/format';
import { salesFilterDefaults, validSalesDateRange, buildSalesParams } from './list-params';
export async function salesReportResponse(request: Request, part = '') {
  if (request.method !== 'GET' || (part && part !== 'download'))
    return Response.json(
      { success: false, message: 'Unknown sales report operation' },
      { status: 404 }
    );
  const source = new URL(request.url).searchParams,
    defaults = salesFilterDefaults(dhakaDate()),
    download = part === 'download';
  const kind = source.get('report') === 'group-fare' ? 'group-fare' : 'b2b';
  if (download && kind === 'group-fare')
    return Response.json(
      { success: false, message: 'Group fare export is not supported.' },
      { status: 404 }
    );
  const requestedSkip = Number(source.get('skip') || 0),
    requestedLimit = Number(source.get('limit') || 15);
  const filters = {
    start_date:
      source.get(kind === 'group-fare' ? 'travel_date_from' : 'start_date') || defaults.start_date,
    end_date:
      source.get(kind === 'group-fare' ? 'travel_date_to' : 'end_date') || defaults.end_date,
    agency_id: source.get('agency_id') || '',
    api_name: source.get(kind === 'group-fare' ? 'vendor' : 'api_name') || '',
    airline_code: source.get('carrier_code') || '',
    skip: Number.isSafeInteger(requestedSkip) && requestedSkip >= 0 ? requestedSkip : 0,
    limit:
      Number.isSafeInteger(requestedLimit) && requestedLimit >= 1
        ? Math.min(requestedLimit, 100)
        : 15
  };
  if (!validSalesDateRange(filters.start_date, filters.end_date))
    return Response.json(
      {
        success: false,
        message: 'Choose a valid date range: start date must not follow end date.'
      },
      { status: 400 }
    );
  try {
    const response = await backendFetch(
      (kind === 'group-fare' ? '/admin/report/b2b/group-fare-sales' : '/admin/report/b2b/sales') +
        (download ? '/download' : '') +
        '?' +
        buildSalesParams(filters, download, kind),
      {
        headers: {
          Accept: download
            ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/json'
            : 'application/json'
        },
        signal: request.signal
      }
    );
    if (
      download &&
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
            'attachment; filename="b2b-sales-report.xlsx"',
          'Cache-Control': 'private, no-store'
        }
      });
    const result = await response.json().catch(() => null);
    return Response.json(result ?? { success: false, message: 'Invalid sales report response' }, {
      status: result ? response.status : 502,
      headers: { 'Cache-Control': 'no-store' }
    });
  } catch {
    return Response.json(
      { success: false, message: 'Sales report service unavailable. Please retry.' },
      { status: 503 }
    );
  }
}
