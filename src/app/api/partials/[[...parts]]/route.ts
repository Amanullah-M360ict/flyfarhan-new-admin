import { partialsResponse } from '@/features/partials/api/data';
export const dynamic = 'force-dynamic';
type Context = { params: Promise<{ parts?: string[] }> };
async function handle(request: Request, context: Context) {
  return partialsResponse(request, (await context.params).parts?.join('/') ?? '');
}
export { handle as GET, handle as PATCH };
