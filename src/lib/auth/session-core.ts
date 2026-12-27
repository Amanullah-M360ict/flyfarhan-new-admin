export const SESSION_COOKIES = [
  'AD_TOKEN',
  'AD_REFRESH_TOKEN',
  'AD_EXPIRES_AT',
  'AD_SESSION_VERSION'
] as const;
export const SESSION_VERSION = '2';

export interface SessionCredentials {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export function credentialsFromResponse(data: any, receivedAt = Date.now()): SessionCredentials {
  const accessToken = data?.access_token || data?.token;
  if (
    typeof accessToken !== 'string' ||
    !accessToken ||
    typeof data?.refresh_token !== 'string' ||
    !data.refresh_token ||
    typeof data?.expires_in !== 'number' ||
    !Number.isFinite(data.expires_in) ||
    data.expires_in <= 0
  ) {
    throw new Error('Invalid authentication response');
  }
  const expiresAt = receivedAt + data.expires_in * 1000;
  if (!Number.isSafeInteger(Math.ceil(expiresAt))) throw new Error('Invalid token expiry');
  return { accessToken, refreshToken: data.refresh_token, expiresAt };
}

export function safeReturnPath(value: string | null) {
  return value && /^\/dashboard(?:\/|\?|$)/.test(value) && !value.includes('\\')
    ? value
    : '/dashboard/overview';
}
