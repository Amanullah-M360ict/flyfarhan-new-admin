import { getDashboardResponse } from '@/features/overview/api/data';

export async function GET() {
  return getDashboardResponse();
}
