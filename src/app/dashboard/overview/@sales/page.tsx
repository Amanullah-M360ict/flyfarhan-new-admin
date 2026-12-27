import { requireAdmin } from '@/lib/auth/guard';
import { RecentBookingTable } from '@/features/overview/components/farhan-activity';

export default async function Sales() {
  await requireAdmin();
  return <RecentBookingTable />;
}
