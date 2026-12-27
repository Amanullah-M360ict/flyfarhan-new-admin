import { searchHistoryResponse } from '@/features/search-history/api/data';
export async function GET(request: Request) {
  return searchHistoryResponse(request, true);
}
