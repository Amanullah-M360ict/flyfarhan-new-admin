import { overdraftResponse } from '@/features/agency-overdraft/api/data';
export async function GET(request: Request) {
  return overdraftResponse(request);
}
export async function POST(request: Request) {
  return overdraftResponse(request);
}
