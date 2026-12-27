import { b2cResponse } from '@/features/b2c-flight-booking/api/data';
type Context = { params: Promise<{ parts?: string[] }> };
async function handle(request: Request, context: Context) {
  return b2cResponse(request, (await context.params).parts ?? []);
}
export const GET = handle;
export const POST = handle;
export const DELETE = handle;
