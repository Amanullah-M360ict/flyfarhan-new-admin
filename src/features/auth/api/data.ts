import 'server-only';
import type { PasswordResetResult } from './types';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { rawServerFetch } from '@/lib/auth/raw-server-fetch';

export function getAdminProfileResponse() {
  return backendFetch('/admin/profile');
}

export async function publicAuthRequest(
  path: string,
  payload: object
): Promise<PasswordResetResult> {
  const base = process.env.NEXT_PUBLIC_BASE_SERVER_URL;
  if (!base) throw new Error('Authentication service unavailable');
  const response = await rawServerFetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    cache: 'no-store',
    signal: AbortSignal.timeout(15000)
  });
  const result = await response.json();
  return {
    success: response.ok && result.success === true,
    message: typeof result.message === 'string' ? result.message : undefined,
    token: typeof result.token === 'string' ? result.token : undefined
  };
}
