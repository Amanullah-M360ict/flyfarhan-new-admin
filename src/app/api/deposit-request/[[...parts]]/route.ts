import { depositResponse } from '@/features/deposit-request/api/data';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ parts?: string[] }> };
async function handle(request: Request, context: Context) {
  return depositResponse(request, (await context.params).parts?.join('/') ?? '');
}
export { handle as GET, handle as PATCH, handle as POST };
