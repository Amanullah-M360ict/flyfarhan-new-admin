import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guard';

export default async function Page() {
  await requireAdmin();
  redirect('/dashboard/settings/profile');
}
