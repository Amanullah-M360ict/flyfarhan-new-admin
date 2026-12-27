import { requireAdmin } from '@/lib/auth/guard';
import { AirlineVolumeChart } from '@/features/overview/components/farhan-charts';

export default async function BarStats() {
  await requireAdmin();
  return <AirlineVolumeChart />;
}
