'use client';

import { useAgencyAccess } from '../hooks/use-agency-access';
import { agencyRequest } from '../api/service';
import { Button } from '@/components/ui/button';

import { cn } from '@/lib/utils';
import { Icons } from '@/components/icons';
import * as React from 'react';
import { toast } from 'sonner';

type AgencyAutoLoginButtonProps = {
  agencyId: number;
  className?: string;
  label?: string;
};

export default function AgencyAutoLoginButton({
  agencyId,
  className,
  label = 'Login'
}: AgencyAutoLoginButtonProps) {
  const { isSuperAdmin, canWrite } = useAgencyAccess();
  const [isLoading, setIsLoading] = React.useState(false);

  const entryCleanup = React.useRef<(() => void) | null>(null);
  React.useEffect(
    () => () => {
      entryCleanup.current?.();
    },
    []
  );

  const handleAgencyLogin = async () => {
    if (!agencyId) {
      toast.error('Agency login information is unavailable.');
      return;
    }

    const portal = window.open('about:blank', '_blank');
    if (!portal) {
      toast.error('Allow popups to enter the agency portal.');
      return;
    }
    entryCleanup.current?.();
    setIsLoading(true);
    let waitingForPortal = false;

    try {
      const response = await agencyRequest<string>('/login', {
        method: 'POST',
        body: JSON.stringify({ agency_id: agencyId })
      });

      if (!response?.success || !response.data) {
        toast.error(response?.message || 'Agency login failed.');
        return;
      }

      const b2bUrl =
        process.env.NEXT_PUBLIC_AGENT_PORTAL_URL ||
        (process.env.NODE_ENV === 'development'
          ? 'http://localhost:3000'
          : 'https://www.b2b.flyfarhan.com.bd');
      // Never put linked agent credentials in a URL or persistent storage.
      // The agent portal must implement the documented ready/ack handshake.
      const portalOrigin = new URL(b2bUrl).origin;
      let delivered = false;
      const cleanup = () => {
        window.removeEventListener('message', receive);
        clearTimeout(timeout);
        entryCleanup.current = null;
        setIsLoading(false);
      };
      const receive = (event: MessageEvent) => {
        if (event.origin !== portalOrigin || event.source !== portal) return;
        if (event.data?.type === 'agency-entry:ready' && !delivered) {
          delivered = true;
          portal.postMessage(
            {
              type: 'agency-entry:credentials',
              payload: response.data,
              adminOrigin: window.location.origin
            },
            portalOrigin
          );
        }
        if (event.data?.type === 'agency-entry:accepted' && delivered) cleanup();
      };
      const timeout = setTimeout(() => {
        cleanup();
        toast.error('Agency portal entry timed out. Please try again.');
        portal.close();
      }, 30000);
      window.addEventListener('message', receive);
      entryCleanup.current = () => {
        cleanup();
        if (!delivered) portal.close();
      };
      waitingForPortal = true;
      portal.location.href = `${b2bUrl}/admin-entry`;
    } catch {
      toast.error('Unable to log in to this agency. Please try again.');
    } finally {
      if (!waitingForPortal) {
        portal.close();
        setIsLoading(false);
      }
    }
  };

  if (!isSuperAdmin || !canWrite) return null;

  return (
    <Button
      size='sm'
      className={cn('gap-2', className)}
      onClick={handleAgencyLogin}
      disabled={isLoading || !agencyId}
    >
      <Icons.login className='mr-2 h-4 w-4' />
      {isLoading ? 'Logging in...' : label}
    </Button>
  );
}
