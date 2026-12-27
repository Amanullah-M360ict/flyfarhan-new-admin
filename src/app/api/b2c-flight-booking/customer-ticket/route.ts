import { ticketResponse } from '@/features/flight-booking/pdf/server';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function POST(request: Request) {
  return ticketResponse(request, 'agent', 'b2c');
}
