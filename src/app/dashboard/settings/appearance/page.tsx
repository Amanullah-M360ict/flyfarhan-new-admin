import { requireAdmin } from '@/lib/auth/guard';
import { AppearanceSettings } from '@/features/settings/components/appearance-settings';

export const metadata = {
  title: 'Dashboard: Appearance settings'
};

export default async function Page() {
  await requireAdmin();

  return <AppearanceSettings />;
}
