import 'server-only';
import { auth, unstable_update, signOut } from '@/auth';
import { requestWithAuth, AuthServiceError } from './request-policy';
import { rawServerFetch } from './raw-server-fetch';
import { sessionExpiredResponse } from './session-expiry';

// Use from Route Handlers and Server Actions, where session cookies are writable.
export async function backendFetch(path: string, init?: RequestInit): Promise<Response> {
  if (!path.startsWith('/') || path.startsWith('//')) throw new Error('Invalid backend path');
  const session = await auth();
  if (!session?.backendToken) return sessionExpiredResponse();
  const base = process.env.NEXT_PUBLIC_BASE_SERVER_URL;
  if (!base) throw new AuthServiceError();

  let permanentlyExpired = false;
  const response = await requestWithAuth(
    base + path,
    { ...init, cache: 'no-store' },
    {
      token: session.backendToken,
      send: rawServerFetch,
      refresh: async () => {
        const refreshed = await unstable_update({ forceRefresh: true });
        if (refreshed?.refreshErrorStatus) {
          return {
            failure: Response.json(
              { success: false, message: 'Unable to refresh session. Please retry.' },
              { status: refreshed.refreshErrorStatus }
            )
          };
        }
        if (!refreshed?.backendToken) return { failure: sessionExpiredResponse() };
        return { token: refreshed.backendToken };
      },
      expire: async () => {
        permanentlyExpired = true;
        // If server cookie cleanup fails, the centralized browser handler can retry
        // clearing the local Auth.js session once it receives the terminal marker.
        await signOut({ redirect: false }).catch(() => {});
      }
    }
  );
  return permanentlyExpired ? sessionExpiredResponse() : response;
}
