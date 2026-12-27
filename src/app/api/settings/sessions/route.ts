import { getAdminSessionsResponse } from '@/features/settings/api/data';

export async function GET() {
  try {
    return await getAdminSessionsResponse();
  } catch {
    return Response.json({ success: false, message: 'Unable to load sessions' }, { status: 503 });
  }
}
