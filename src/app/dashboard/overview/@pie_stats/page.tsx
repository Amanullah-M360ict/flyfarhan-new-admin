import { requireAdmin } from '@/lib/auth/guard';
import { BookingDistributionChart } from '@/features/overview/components/farhan-charts';

export default async function Stats() {
  await requireAdmin();
  return <BookingDistributionChart />;
}
