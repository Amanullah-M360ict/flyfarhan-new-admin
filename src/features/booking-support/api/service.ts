import { supportReplyPayload } from './reply-payload';
import { apiClient } from '@/lib/api-client';
import type { Support, SupportDetail, SupportResponse, SupportListParams } from './types';
import { supportParams } from './list-params';
export async function getSupports(filters: SupportListParams, signal?: AbortSignal) {
  const result = await apiClient<SupportResponse<Support[]>>(
    '/booking-support?' + supportParams(filters),
    { signal }
  );
  if (!result.success) throw new Error(result.message || 'Unable to load support conversations');
  if (!Array.isArray(result.data)) throw new Error('Invalid support list response');
  return result;
}
export async function getSupport(id: number, signal?: AbortSignal) {
  const result = await apiClient<SupportResponse<SupportDetail>>('/booking-support/' + id, {
    signal
  });
  if (!result.success) throw new Error(result.message || 'Unable to load this conversation');
  if (!result.data || !Array.isArray(result.data.message_data))
    throw new Error('Invalid support conversation response');
  return result;
}
export async function replySupport({
  id,
  message,
  file
}: {
  id: number;
  message: string;
  file: File | null;
}) {
  const body = supportReplyPayload(message, file);
  const result = await apiClient<SupportResponse<unknown>>('/booking-support/' + id, {
    method: 'POST',
    body
  });
  if (!result.success) throw new Error(result.message || 'Reply could not be sent');
  return result;
}
