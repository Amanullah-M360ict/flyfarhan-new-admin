import { requireAdmin } from '@/lib/auth/guard';
import StatesViewPage from '@/features/elements/components/states-view-page';

export const metadata = {
  title: 'Dashboard: Error & Empty States'
};

export default async function Page() {
  await requireAdmin();

  return <StatesViewPage />;
}
