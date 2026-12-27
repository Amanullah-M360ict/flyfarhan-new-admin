export class AuthServiceError extends Error {
  constructor(
    message = 'Authentication service unavailable. Please retry.',
    public status = 503
  ) {
    super(message);
  }
}
export type RefreshResult =
  | { token: string; failure?: never }
  | { token?: never; failure: Response };
export interface RequestAuth {
  token: string;
  send: typeof fetch;
  refresh: (failedToken: string) => Promise<RefreshResult>;
  expire: () => void | Promise<void>;
}

async function isRequestValidationError(response: Response): Promise<boolean> {
  if (response.status !== 401) return false;
  const body = await response
    .clone()
    .json()
    .catch(() => null);
  if (body?.success !== false || typeof body.message !== 'string') return false;

  const message = body.message;
  return (
    /\b(?:otp|one[- ]time password|(?:current|old) password)\b/i.test(message) &&
    /\b(?:invalid|incorrect|wrong|expired|mismatch(?:ed)?|failed|not valid|not found|not match|does not match|required)\b/i.test(
      message
    )
  );
}

// Shared browser/server policy. A 403, failed network request or 5xx never starts
// recovery or logs out the account. Replay is bounded to one authenticated retry.
export async function requestWithAuth(
  input: RequestInfo | URL,
  init: RequestInit | undefined,
  auth: RequestAuth
): Promise<Response> {
  const headers = new Headers(
    init?.headers || (input instanceof Request ? input.headers : undefined)
  );
  const retry = input instanceof Request ? input.clone() : input;
  headers.set('Authorization', `Bearer ${auth.token}`);
  const response = await auth.send(input, { ...init, headers });
  if (response.status !== 401 || (await isRequestValidationError(response))) return response;
  const result = await auth.refresh(auth.token);
  if (result.failure) {
    if (result.failure.status === 401) await auth.expire();
    return result.failure;
  }
  headers.set('Authorization', `Bearer ${result.token}`);
  const retried = await auth.send(retry, { ...init, headers });
  if (retried.status === 401 && !(await isRequestValidationError(retried))) await auth.expire();
  return retried;
}

export function isProtectedBackendRequest(
  input: RequestInfo | URL,
  init: RequestInit | undefined,
  base: string
) {
  const url = input instanceof Request ? input.url : String(input);
  if (!url.startsWith(`${base}/`)) return false;
  const headers = new Headers(
    init?.headers || (input instanceof Request ? input.headers : undefined)
  );
  const path = url.slice(base.length).split('?')[0];
  return (
    headers.has('Authorization') ||
    path === '/admin' ||
    path.startsWith('/admin/') ||
    [
      '/auth/admin/sessions',
      '/auth/admin/logout',
      '/auth/admin/logout-single',
      '/auth/admin/logout-all'
    ].includes(path)
  );
}
