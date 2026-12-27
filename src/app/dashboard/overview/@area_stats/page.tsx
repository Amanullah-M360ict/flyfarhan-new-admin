import { requireAdmin } from '@/lib/auth/guard';
import { BookingTrendChart } from '@/features/overview/components/farhan-charts';

export default async function AreaStats() {
  await requireAdmin();
  return <BookingTrendChart />;
}
