'use server';

import { signOut } from '@/auth';
import { changeAdminPassword, revokeAdminSession, updateOtpSettings } from './api/data';
import {
  passwordChangeSchema,
  otpSettingsSchema,
  revokeSessionSchema,
  type PasswordChange,
  type OtpSettingsInput,
  type SettingsResult,
  type OtpSettings
} from './api/types';

async function clearLocalSession(result: SettingsResult): Promise<SettingsResult> {
  if (result.success) await signOut({ redirect: false }).catch(() => {});
  // The browser lifecycle also clears Auth.js, even when cookie cleanup fails here.
  return result;
}
export async function changePassword(input: PasswordChange): Promise<SettingsResult> {
  const validated = passwordChangeSchema.safeParse(input);
  if (!validated.success) return { success: false, message: validated.error.issues[0]?.message };
  try {
    const result = await changeAdminPassword(
      validated.data.currentPassword,
      validated.data.newPassword
    );
    return clearLocalSession(result);
  } catch {
    return { success: false, message: 'Unable to change password. Please retry.' };
  }
}

export async function saveOtpSettings(
  input: OtpSettingsInput
): Promise<SettingsResult<OtpSettings>> {
  const validated = otpSettingsSchema.safeParse(input);
  if (!validated.success) return { success: false, message: 'Invalid OTP settings' };
  try {
    return await updateOtpSettings(validated.data);
  } catch {
    return { success: false, message: 'Unable to update OTP settings. Please retry.' };
  }
}

export async function revokeSession(input: {
  session_id: string;
  is_current: boolean;
}): Promise<SettingsResult> {
  const validated = revokeSessionSchema.safeParse(input);
  if (!validated.success) return { success: false, message: 'Invalid session' };
  try {
    const result = await revokeAdminSession(validated.data.session_id);
    return validated.data.is_current ? clearLocalSession(result) : result;
  } catch {
    return { success: false, message: 'Unable to log out session. Please retry.' };
  }
}

export async function revokeAllSessions(): Promise<SettingsResult> {
  try {
    return clearLocalSession(await revokeAdminSession());
  } catch {
    return { success: false, message: 'Unable to log out all sessions. Please retry.' };
  }
}
