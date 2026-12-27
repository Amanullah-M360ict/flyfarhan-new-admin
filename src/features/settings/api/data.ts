import 'server-only';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { isSessionExpired, SESSION_EXPIRED } from '@/lib/auth/session-expiry';
import {
  adminSessionsSchema,
  otpSettingsResponseSchema,
  profileUpdateSchema,
  type OtpSettingsInput,
  type SettingsResult
} from './types';

async function readResult(response: Response, allowImplicitSuccess = false) {
  const body = response.status === 204 ? { success: true } : await response.json();
  return {
    success:
      response.ok &&
      (response.status === 204 ||
        body?.success === true ||
        (allowImplicitSuccess && body && body.success === undefined)),
    message:
      typeof body?.message === 'string'
        ? body.message
        : response.status === 404
          ? 'This session no longer exists. Refresh the list.'
          : undefined,
    code: response.status === 401 && isSessionExpired(body) ? SESSION_EXPIRED : undefined,
    data: body?.data,
    status: response.status
  };
}

export async function updatePersonalInfo(body: FormData) {
  const result = await readResult(await backendFetch('/admin/profile', { method: 'PATCH', body }));
  if (!result.success)
    return Response.json(
      { success: false, code: result.code, message: result.message || 'Unable to update profile' },
      { status: result.status >= 400 ? result.status : 422 }
    );
  const parsed = profileUpdateSchema.safeParse(result.data ?? {});
  return Response.json({
    success: true,
    message: result.message,
    data: parsed.success ? parsed.data : undefined
  });
}
export async function changeAdminPassword(
  oldPassword: string,
  newPassword: string
): Promise<SettingsResult> {
  const result = await readResult(
    await backendFetch('/admin/profile/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ old_password: oldPassword, new_password: newPassword })
    })
  );
  return { success: result.success, code: result.code, message: result.message };
}

export async function getOtpSettingsResponse() {
  const result = await readResult(await backendFetch('/admin/profile/settings'));
  if (!result.success)
    return Response.json(
      {
        success: false,
        code: result.code,
        message: result.message || 'Unable to load OTP settings'
      },
      { status: result.status >= 400 ? result.status : 502 }
    );
  const parsed = otpSettingsResponseSchema.safeParse(result.data);
  if (!parsed.success)
    return Response.json(
      { success: false, message: 'Invalid OTP settings response' },
      { status: 502 }
    );
  return Response.json(
    { success: true, data: parsed.data },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function updateOtpSettings(input: OtpSettingsInput) {
  const result = await readResult(
    await backendFetch('/admin/profile/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    })
  );
  const parsed = otpSettingsResponseSchema.safeParse(result.data);
  return {
    success: result.success,
    code: result.code,
    message: result.message,
    data: parsed.success ? parsed.data : undefined
  };
}

export async function getAdminSessionsResponse() {
  const result = await readResult(
    await backendFetch('/auth/admin/sessions', {
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' }
    }),
    true
  );
  if (!result.success)
    return Response.json(
      { success: false, code: result.code, message: result.message || 'Unable to load sessions' },
      { status: result.status >= 400 ? result.status : 502 }
    );
  const parsed = adminSessionsSchema.safeParse(result.data);
  if (!parsed.success)
    return Response.json({ success: false, message: 'Invalid session list' }, { status: 502 });
  return Response.json(
    { success: true, data: parsed.data },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function revokeAdminSession(id?: string): Promise<SettingsResult> {
  const result = await readResult(
    await backendFetch(id ? '/auth/admin/logout-single' : '/auth/admin/logout-all', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(id ? { session_id: id } : {})
    })
  );
  return { success: result.success, code: result.code, message: result.message };
}
