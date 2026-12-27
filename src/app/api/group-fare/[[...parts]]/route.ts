import { groupFareResponse } from '@/features/group-fare/api/data';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ parts?: string[] }> };
async function handle(request: Request, context: Context) {
  return groupFareResponse(request, (await context.params).parts?.join('/') ?? '');
}
export { handle as GET, handle as POST, handle as PATCH };
