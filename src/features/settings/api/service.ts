import { apiClient } from '@/lib/api-client';
import type { AdminSession, OtpSettings, ProfileUpdate, SettingsResult } from './types';

export async function savePersonalInfo(body: FormData): Promise<SettingsResult<ProfileUpdate>> {
  // The shared client leaves multipart boundaries to the browser.
  const result = await apiClient<SettingsResult<ProfileUpdate>>('/admin-profile', {
    method: 'PATCH',
    body,
    cache: 'no-store'
  });
  if (!result.success) throw new Error(result.message || 'Unable to update profile');
  return result;
}

export async function getOtpSettings(): Promise<OtpSettings> {
  const result = await apiClient<SettingsResult<OtpSettings>>('/settings/otp', {
    cache: 'no-store'
  });
  if (!result.success || !result.data)
    throw new Error(result.message || 'Unable to load OTP settings');
  return result.data;
}

export async function getAdminSessions(): Promise<AdminSession[]> {
  const result = await apiClient<SettingsResult<AdminSession[]>>('/settings/sessions', {
    cache: 'no-store'
  });
  if (!result.success || !result.data) throw new Error(result.message || 'Unable to load sessions');
  return result.data;
}
