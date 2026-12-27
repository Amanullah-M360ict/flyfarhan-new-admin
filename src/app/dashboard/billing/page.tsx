import { requireAdmin } from '@/lib/auth/guard';
import BillingView from './billing-view';

export default async function Page() {
  await requireAdmin();
  return <BillingView />;
}
