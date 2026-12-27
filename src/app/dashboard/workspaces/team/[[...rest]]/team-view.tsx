'use client';

import PageContainer from '@/components/layout/page-container';
import { OrganizationProfile } from '@clerk/nextjs';
import { teamInfoContent } from '@/config/infoconfig';

import { ClerkFeature } from '@/features/auth/components/clerk-integration';

export default function TeamView() {
  return (
    <ClerkFeature>
      <ConnectedView />
    </ClerkFeature>
  );
}

function ConnectedView() {
  return (
    <PageContainer
      pageTitle='Team Management'
      pageDescription='Manage your workspace team, members, roles, security and more.'
      infoContent={teamInfoContent}
    >
      <OrganizationProfile />
    </PageContainer>
  );
}
