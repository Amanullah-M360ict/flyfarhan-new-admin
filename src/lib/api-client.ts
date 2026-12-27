import { handleSessionExpired } from './auth/browser-session';
import { isSessionExpired } from './auth/session-expiry';

const BASE_URL = '/api';

export class ApiClientError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

// Browser-side wrapper for same-origin Route Handlers. The session cookie is
// sent automatically. Never interpret an unrelated 401 as permanent expiry.
export async function apiClient<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);
  if (!headers.has('Content-Type') && !(options?.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(BASE_URL + endpoint, { ...options, headers });
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    if (response.status === 401 && isSessionExpired(result)) handleSessionExpired(result);
    const message =
      typeof result?.message === 'string'
        ? result.message
        : typeof result?.error === 'string'
          ? result.error
          : 'API error: ' + response.status + ' ' + response.statusText;
    throw new ApiClientError(
      message,
      response.status,
      typeof result?.code === 'string' ? result.code : undefined
    );
  }
  return response.json() as Promise<T>;
}

/** Builds a query string from filters, skipping empty values. */
export function toSearchParams(filters: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }
  return params.toString();
}
