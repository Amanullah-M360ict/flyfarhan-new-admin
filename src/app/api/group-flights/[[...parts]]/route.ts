import { groupFlightsResponse } from '@/features/group-flights/api/data';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ parts?: string[] }> };

async function handle(request: Request, context: Context) {
  return groupFlightsResponse(request, (await context.params).parts?.join('/') ?? '');
}

export { handle as GET, handle as POST, handle as PATCH };
