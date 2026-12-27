import { requireAdmin } from '@/lib/auth/guard';
import { redirect } from 'next/navigation';

export default async function Page() {
  await requireAdmin();

  redirect('/dashboard/forms/basic');
}
