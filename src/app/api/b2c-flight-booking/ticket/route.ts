import { ticketResponse } from '@/features/flight-booking/pdf/server';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(request: Request) {
  return ticketResponse(request, 'gds', 'b2c');
}
