import { requireAdmin } from '@/lib/auth/guard';
import { OverviewProvider } from '@/features/overview/components/overview-provider';
import { FarhanOverview } from '@/features/overview/components/farhan-overview';
import type { ReactNode } from 'react';

export default async function OverviewLayout({
  sales,
  pie_stats,
  bar_stats,
  area_stats
}: {
  sales: ReactNode;
  pie_stats: ReactNode;
  bar_stats: ReactNode;
  area_stats: ReactNode;
}) {
  await requireAdmin();
  return (
    <OverviewProvider>
      <FarhanOverview
        areaStats={area_stats}
        pieStats={pie_stats}
        barStats={bar_stats}
        sales={sales}
      />
    </OverviewProvider>
  );
}
