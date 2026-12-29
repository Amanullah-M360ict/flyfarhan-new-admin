'use client';

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { useQueryClient } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';
import { subscribeSessionResume } from '@/lib/auth/session-visibility';
import {
  getSessionEndRequest,
  readBrowserSession,
  requestSessionEnd,
  subscribeSessionEnd
} from '@/lib/auth/browser-session';

export function SessionLifecycle({ children }: { children: ReactNode }) {
  const { status, update } = useSession();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const ending = useSyncExternalStore(subscribeSessionEnd, getSessionEndRequest, () => null);
  const started = useRef(false);
  const probedUnauthenticated = useRef(false);

  useEffect(() => {
    if (status === 'authenticated') probedUnauthenticated.current = false;
    if (!pathname.startsWith('/dashboard') || ending) return;
    let active = true;

    const verifyLocalSession = async () => {
      const result = await readBrowserSession();
      if (!active || getSessionEndRequest()) return;
      if (result.status === 'expired') requestSessionEnd();
      else if (result.status === 'authenticated' && status === 'unauthenticated') {
        // Recover Auth.js state only after independently verifying the cookie.
        void update().catch(() => {});
      }
    };

    if (status === 'unauthenticated' && !probedUnauthenticated.current) {
      probedUnauthenticated.current = true;
      void verifyLocalSession();
    }
    const unsubscribeResume = subscribeSessionResume(document, () => {
      void verifyLocalSession();
    });
    return () => {
      active = false;
      unsubscribeResume();
    };
  }, [status, pathname, ending, update]);

  useEffect(() => {
    if (!ending || started.current) return;
    started.current = true;

    void queryClient.cancelQueries();
    queryClient.clear();
    if (ending.reason === 'expired') toast.error('Your session has ended. Please sign in again.');

    // Clear the browser cookie and publish Auth.js's cross-tab sign-out event.
    // Do not leave the interface blocked indefinitely if the network is unavailable.
    void (async () => {
      let timeout: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([
          signOut({ redirect: false }).catch(() => {}),
          new Promise<void>((resolve) => {
            timeout = setTimeout(resolve, 1500);
          })
        ]);
      } finally {
        if (timeout) clearTimeout(timeout);
        window.location.replace('/auth/sign-in');
      }
    })();
  }, [ending, queryClient]);

  if (!ending) return children;
  return (
    <>
      <Toaster />
      <main
        className='bg-background text-foreground flex min-h-dvh items-center justify-center gap-3 p-4'
        role='status'
      >
        <Spinner />
        {ending.reason === 'expired' ? 'Session expired. Opening sign in...' : 'Signing out...'}
      </main>
    </>
  );
}
