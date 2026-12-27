import { getAgencyBalanceResponse } from '@/features/overview/api/data';

export async function GET() {
  return getAgencyBalanceResponse();
}
