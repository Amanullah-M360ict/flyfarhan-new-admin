import type { Session } from 'next-auth';
import { isSessionExpired } from './session-expiry';

export const SESSION_ENDING_EVENT = 'farhan:session-ending';

type SessionEndReason = 'expired' | 'signed-out';
type SessionEndRequest = { reason: SessionEndReason };

let pendingEnd: SessionEndRequest | null = null;
const listeners = new Set<() => void>();

export function subscribeSessionEnd(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSessionEndRequest() {
  return pendingEnd;
}

export function requestSessionEnd(reason: SessionEndReason = 'expired') {
  if (typeof window === 'undefined' || pendingEnd) return;
  pendingEnd = { reason };
  window.dispatchEvent(new Event(SESSION_ENDING_EVENT));
  listeners.forEach((listener) => listener());
}

export function handleSessionExpired(result: unknown): boolean {
  if (!isSessionExpired(result)) return false;
  requestSessionEnd();
  return true;
}

type BrowserSessionResult =
  | { status: 'authenticated'; session: Session }
  | { status: 'expired' }
  | { status: 'unavailable' };

let sessionRead: Promise<BrowserSessionResult> | undefined;

// Share overlapping focus and socket checks. A failed session endpoint request
// is unavailable; only a successful anonymous response or explicit 401 expires.
export function readBrowserSession(): Promise<BrowserSessionResult> {
  if (sessionRead) return sessionRead;
  const request = (async (): Promise<BrowserSessionResult> => {
    try {
      const response = await fetch('/api/auth/session', {
        cache: 'no-store',
        headers: { Accept: 'application/json' }
      });
      if (response.status === 401) return { status: 'expired' };
      if (!response.ok) return { status: 'unavailable' };
      const session = (await response.json()) as Session | null;
      if (
        typeof session?.backendToken === 'string' &&
        session.backendToken &&
        session.user?.email
      ) {
        return { status: 'authenticated', session };
      }
      if (
        session === null ||
        (typeof session === 'object' &&
          session !== null &&
          !Array.isArray(session) &&
          (Object.keys(session).length === 0 || 'user' in session || 'expires' in session))
      ) {
        return { status: 'expired' };
      }
      return { status: 'unavailable' };
    } catch {
      return { status: 'unavailable' };
    }
  })().finally(() => {
    if (sessionRead === request) sessionRead = undefined;
  });
  sessionRead = request;
  return request;
}
