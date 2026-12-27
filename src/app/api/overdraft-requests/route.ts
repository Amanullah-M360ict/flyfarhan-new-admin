import { requestResponse } from '@/features/overdraft-requests/api/data';
export async function GET(request: Request) {
  return requestResponse(request);
}
