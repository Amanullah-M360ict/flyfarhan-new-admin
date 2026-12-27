'use client';

import { requestSessionEnd } from '@/lib/auth/browser-session';

export function finishSettingsSession() {
  requestSessionEnd('signed-out');
}
