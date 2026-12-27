'use server';
import { backendFetch } from '@/lib/auth/backend-fetch';
import { signOut } from '@/auth';
import { publicAuthRequest } from './api/data';
import * as z from 'zod';
import type { PasswordResetResult } from './api/types';

export async function logoutAdmin() {
  try {
    const response = await backendFetch('/auth/admin/logout', { method: 'POST' });
    if (!response.ok && response.status !== 401)
      return { success: false, message: 'Unable to sign out. Please retry.' };
    await signOut({ redirect: false }).catch(() => {});
    return { success: true, message: 'Signed out' };
  } catch {
    return { success: false, message: 'Unable to sign out. Please retry.' };
  }
}

export async function requestReset(email: string) {
  if (!z.email().safeParse(email).success)
    return { success: false, message: 'Enter a valid email' };
  return publicAuthRequest('/common/send-email-otp', { email, type: 'reset_admin' });
}

export async function verifyReset(email: string, otp: string): Promise<PasswordResetResult> {
  if (!z.email().safeParse(email).success || !/^\d{6}$/.test(otp))
    return { success: false, message: 'Enter a valid email and OTP' };
  return publicAuthRequest('/common/match-email-otp', { email, otp, type: 'reset_admin' });
}

export async function resetPassword(
  email: string,
  token: string,
  password: string,
  captchaToken?: string
) {
  if (!z.email().safeParse(email).success || !token || password.length < 8)
    return { success: false, message: 'Invalid password reset details' };
  if (process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_ENABLED === 'true' && !captchaToken)
    return { success: false, message: 'Complete the security check' };
  const result = await publicAuthRequest('/auth/admin/forget-password', {
    email,
    token,
    password,
    captchaToken
  });
  if (result.success) await signOut({ redirect: false });
  return result;
}
