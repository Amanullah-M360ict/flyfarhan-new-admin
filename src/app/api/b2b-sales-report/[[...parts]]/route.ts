import { salesReportResponse } from '@/features/b2b-sales-report/api/data';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ parts?: string[] }> };
export async function GET(request: Request, context: Context) {
  return salesReportResponse(request, (await context.params).parts?.join('/') ?? '');
}
