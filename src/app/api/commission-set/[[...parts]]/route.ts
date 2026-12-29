import { commissionResponse } from '@/features/commission-set/api/data';
export const dynamic = 'force-dynamic';
async function handle(request: Request, context: { params: Promise<{ parts?: string[] }> }) {
  return commissionResponse(request, (await context.params).parts?.join('/') ?? '');
}
export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
