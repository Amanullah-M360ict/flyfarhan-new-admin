import { hotelResponse } from '@/features/hotel-booking/api/data';
type Context = { params: Promise<{ id: string }> };
async function handle(request: Request, context: Context) {
  const { id } = await context.params;
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0)
    return Response.json({ success: false, message: 'Invalid booking ID' }, { status: 400 });
  return hotelResponse(request, Number(id));
}
export const GET = handle;
export const PUT = handle;
