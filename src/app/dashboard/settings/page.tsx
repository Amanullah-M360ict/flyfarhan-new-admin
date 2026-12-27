import { redirect } from 'next/navigation';
import { PROFILE_TABS } from '@/features/settings/api/types';

export default async function Page({ searchParams }: { searchParams: Promise<{ tabs?: string }> }) {
  const { tabs } = await searchParams;
  redirect(
    tabs && PROFILE_TABS.includes(tabs as (typeof PROFILE_TABS)[number])
      ? '/dashboard/settings/profile?tabs=' + encodeURIComponent(tabs)
      : '/dashboard/settings/profile'
  );
}
