import { requestResponse } from '@/features/overdraft-requests/api/data';
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) <= 0)
    return Response.json({ success: false, message: 'Invalid request ID' }, { status: 400 });
  return requestResponse(request, Number(id));
}
