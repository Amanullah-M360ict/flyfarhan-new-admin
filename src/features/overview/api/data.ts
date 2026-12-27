import 'server-only';
import type { z } from 'zod';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { dashboardSchema, agencyRequestsSchema, agencyBalanceSchema } from './types';

async function overviewResponse<T>(path: string, schema: z.ZodType<T>) {
  try {
    const response = await backendFetch(path, { headers: { Accept: 'application/json' } });
    const body = await response.json().catch(() => null);
    if (!response.ok || body?.success !== true) {
      return Response.json(
        {
          success: false,
          code: typeof body?.code === 'string' ? body.code : undefined,
          message:
            typeof body?.message === 'string' ? body.message : 'Unable to load dashboard data'
        },
        { status: response.ok ? 502 : response.status }
      );
    }
    const parsed = schema.safeParse(body.data);
    if (!parsed.success)
      return Response.json(
        { success: false, message: 'Unexpected dashboard data format' },
        { status: 502 }
      );
    return Response.json(
      { success: true, data: parsed.data },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json(
      { success: false, message: 'Unable to load dashboard data. Please retry.' },
      { status: 503 }
    );
  }
}

export const getDashboardResponse = () => overviewResponse('/admin/dashboard', dashboardSchema);
export const getAgencyRequestsResponse = () =>
  overviewResponse(
    '/admin/agency?is_registration_request=true&skip=0&limit=5',
    agencyRequestsSchema
  );
export const getAgencyBalanceResponse = () =>
  overviewResponse('/admin/agency/balances', agencyBalanceSchema);
