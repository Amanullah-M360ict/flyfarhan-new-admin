import { overdraftResponse } from '@/features/agency-overdraft/api/data';
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) < 1)
    return Response.json({ success: false, message: 'Invalid overdraft ID' }, { status: 400 });
  return overdraftResponse(request, Number(id));
}
