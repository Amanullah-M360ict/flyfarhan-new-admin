'use client';

import { logoutAdmin } from '@/features/auth/actions';
import { requestSessionEnd } from '@/lib/auth/browser-session';
import { toast } from 'sonner';

export function useAdminLogout() {
  return async () => {
    const result = await logoutAdmin();
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    requestSessionEnd('signed-out');
  };
}
