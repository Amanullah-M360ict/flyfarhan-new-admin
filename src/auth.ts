import NextAuth, { CredentialsSignin } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { headers } from 'next/headers';
import { createHash } from 'crypto';
import { rawServerFetch } from '@/lib/auth/raw-server-fetch';
import { AuthServiceError } from '@/lib/auth/request-policy';
import { credentialsFromResponse } from '@/lib/auth/session-core';
import type { JWT } from 'next-auth/jwt';

const base = process.env.NEXT_PUBLIC_BASE_SERVER_URL!;
// Login/refresh are the raw auth endpoints, outside the protected request layer.
const authFetch = rawServerFetch;
export const AUTH_COOKIE = 'farhan.admin.session-token';
export class TwoFactorRequired extends CredentialsSignin {
  code = 'two_factor_required';
  constructor(public email: string) {
    super('Two-factor verification required');
  }
}
export class BackendSessionUnsupported extends CredentialsSignin {
  code = 'backend_session_unsupported';
}

export class BackendSignInFailed extends CredentialsSignin {
  constructor(public backendMessage: string) {
    super();
  }
}

export class CaptchaVerificationFailed extends CredentialsSignin {
  code = 'captcha_verification_failed';

  constructor(public backendMessage = 'Complete the security verification and try again.') {
    super();
  }
}

type RefreshEntry = { promise: Promise<JWT | null>; until: number };
// Instrumentation, RSC and route handlers can load separate copies of this
// module. Their requests must share rotation state, including during dev HMR.
const runtime = globalThis as typeof globalThis & {
  __farhanAdminRefreshes?: Map<string, RefreshEntry>;
};
const refreshCache = (runtime['__farhanAdminRefreshes'] ||= new Map<string, RefreshEntry>());
export function refreshAccessToken(token: JWT): Promise<JWT | null> {
  const key = createHash('sha256')
    .update(base)
    .update('\0')
    .update(token.refreshToken)
    .digest('hex');
  const now = Date.now();
  refreshCache.forEach((entry, id) => {
    if (entry.until <= now) refreshCache.delete(id);
  });
  const cached = refreshCache.get(key);
  if (cached) return cached.promise;
  const promise = (async () => {
    try {
      const response = await authFetch(`${base}/auth/admin/refresh-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: token.refreshToken }),
        cache: 'no-store',
        signal: AbortSignal.timeout(15000)
      });
      const receivedAt = Date.now();
      if (response.status === 401) return null;
      const data = await response.json();
      if (!response.ok || data.success === false)
        throw new AuthServiceError(undefined, response.ok ? 502 : response.status);
      const next = credentialsFromResponse(data, receivedAt);
      return {
        ...token,
        backendToken: next.accessToken,
        refreshToken: next.refreshToken,
        accessTokenExpires: next.expiresAt
      };
    } catch (error) {
      throw error instanceof AuthServiceError ? error : new AuthServiceError();
    }
  })();
  refreshCache.set(key, { promise, until: now + 60000 });
  void promise.then(
    () => {
      // Retain both successful rotations and confirmed invalid refresh tokens
      // briefly so concurrent requests receive the same result.
      const entry = refreshCache.get(key);
      if (entry) entry.until = Date.now() + 15000;
    },
    () => {
      refreshCache.delete(key);
    }
  );
  return promise;
}

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  providers: [
    Credentials({
      credentials: { email: {}, password: {}, OTP: {}, captchaToken: {} },
      async authorize(credentials) {
        const email = typeof credentials.email === 'string' ? credentials.email : '';
        const password = typeof credentials.password === 'string' ? credentials.password : '';
        const OTP = typeof credentials.OTP === 'string' ? credentials.OTP : '';
        if (!email || (!password && !OTP)) return null;
        const captchaEnabled = process.env.NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_ENABLED === 'true';
        const captchaToken =
          captchaEnabled && typeof credentials.captchaToken === 'string'
            ? credentials.captchaToken.trim()
            : undefined;
        if (
          captchaEnabled &&
          (!captchaToken ||
            captchaToken === 'undefined' ||
            captchaToken === 'null' ||
            captchaToken.length > 2048)
        )
          throw new CaptchaVerificationFailed();
        const response = await authFetch(`${base}/auth/admin/login${OTP ? '/2fa' : ''}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': (await headers()).get('user-agent') || 'Farhan admin'
          },
          body: JSON.stringify(
            OTP ? { email, OTP, captchaToken } : { email, password, captchaToken }
          ),
          cache: 'no-store',
          signal: AbortSignal.timeout(15000)
        });
        const receivedAt = Date.now();
        const data = await response.json();
        if (!response.ok || !data?.success) {
          if (
            captchaEnabled &&
            (response.status === 400 || response.status === 422) &&
            typeof data?.message === 'string' &&
            /captcha|turnstile/i.test(data.message)
          )
            throw new CaptchaVerificationFailed(data.message);
          if (typeof data?.message === 'string' && data.message)
            throw new BackendSignInFailed(data.message);
          return null;
        }
        if (!OTP && data.data?.twoFA === 1 && !(data.access_token || data.token))
          throw new TwoFactorRequired(data.data.email || email);
        let session;
        try {
          session = credentialsFromResponse(data, receivedAt);
        } catch {
          // An old backend may issue access without the rotating-session fields.
          // Revoke only the credential just created, then report an actionable
          // integration failure instead of leaving an orphan login behind.
          const issued = data.access_token || data.token;
          if (typeof issued === 'string' && issued) {
            try {
              await authFetch(`${base}/auth/admin/logout`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${issued}` },
                cache: 'no-store',
                signal: AbortSignal.timeout(5000)
              });
            } catch {
              /* Best-effort cleanup of this failed login only. */
            }
          }
          throw new BackendSessionUnsupported('Backend must supply refresh_token and expires_in');
        }
        return {
          id: String(data.data?.id || email),
          name: data.data?.username || email,
          email,
          backendToken: session.accessToken,
          refreshToken: session.refreshToken,
          accessTokenExpires: session.expiresAt
        };
      }
    })
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user)
        return {
          ...token,
          backendToken: user.backendToken,
          refreshToken: user.refreshToken,
          accessTokenExpires: user.accessTokenExpires
        };
      if (!token.backendToken || !token.refreshToken || !Number.isFinite(token.accessTokenExpires))
        return null;
      // Refresh is request-driven: ordinary session reads never call the backend.
      if (!(trigger === 'update' && session?.forceRefresh === true)) return token;
      try {
        const refreshed = await refreshAccessToken(token);
        return refreshed ? { ...refreshed, refreshErrorStatus: undefined } : null;
      } catch (error) {
        return {
          ...token,
          refreshErrorStatus: error instanceof AuthServiceError ? error.status : 503
        };
      }
    },
    async session({ session, token }) {
      session.backendToken = token.backendToken;
      session.accessTokenExpires = token.accessTokenExpires;
      session.refreshErrorStatus = token.refreshErrorStatus;
      return session;
    }
  },
  pages: { signIn: '/auth/sign-in' },
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET,
  trustHost: true,
  cookies: {
    sessionToken: {
      name: AUTH_COOKIE,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production'
      }
    }
  },
  logger: {
    error(error) {
      console.error('[auth]', error.name);
    }
  }
});
