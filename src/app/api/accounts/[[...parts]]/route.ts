import { accountsResponse } from '@/features/accounts/api/data';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ parts?: string[] }> };
async function handle(request: Request, context: Context) {
  return accountsResponse(request, (await context.params).parts?.join('/') ?? '');
}
export { handle as GET, handle as POST, handle as PATCH };
