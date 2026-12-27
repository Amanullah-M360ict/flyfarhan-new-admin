import { hotelResponse } from '@/features/hotel-booking/api/data';
export async function GET(request: Request) {
  return hotelResponse(request);
}
