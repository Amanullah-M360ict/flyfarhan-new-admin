import { getAgencyRequestsResponse } from '@/features/overview/api/data';

export async function GET() {
  return getAgencyRequestsResponse();
}
