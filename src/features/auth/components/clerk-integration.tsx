'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useOrganization, useUser } from '@clerk/nextjs';
import { useSession } from 'next-auth/react';
import { StatusPage } from '@/components/status-page';
import { Icons } from '@/components/icons';
import Link from 'next/link';

interface IntegrationAccess {
  enabled: boolean;
  connected: boolean;
  hasOrg: boolean;
  permissions: string[];
  role?: string;
}

const IntegrationContext = createContext<IntegrationAccess>({
  enabled: false,
  connected: false,
  hasOrg: false,
  permissions: []
});

export function useClerkIntegration() {
  return useContext(IntegrationContext);
}

export function ClerkAccessProvider({ children }: { children: ReactNode }) {
  const { organization, membership } = useOrganization();
  const { user } = useUser();
  const { data: session } = useSession();
  const email = session?.user?.email?.toLowerCase();
  const connected =
    !!email &&
    user?.emailAddresses.some((address) => address.emailAddress.toLowerCase() === email) === true;
  return (
    <IntegrationContext.Provider
      value={{
        enabled: true,
        connected,
        hasOrg: connected && !!organization,
        permissions: connected ? membership?.permissions || [] : [],
        role: connected ? membership?.role : undefined
      }}
    >
      {children}
    </IntegrationContext.Provider>
  );
}

export function ClerkFeature({ children }: { children: ReactNode }) {
  const { enabled, connected } = useClerkIntegration();
  if (!enabled || !connected)
    return (
      <StatusPage
        className='py-16'
        icon={<Icons.lock />}
        title='Organization service'
        description={
          enabled
            ? 'Connect your organization account to use this feature.'
            : 'This feature requires an organization service connection.'
        }
        actions={
          enabled ? (
            <Link className='underline' href='/auth/clerk-connect'>
              Connect organization account
            </Link>
          ) : undefined
        }
      />
    );
  return children;
}
