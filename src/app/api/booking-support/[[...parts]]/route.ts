import { supportResponse } from '@/features/booking-support/api/data';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ parts?: string[] }> };
async function handle(request: Request, context: Context) {
  return supportResponse(request, (await context.params).parts?.join('/') ?? '');
}
export { handle as GET, handle as POST };
