import { cn } from '@/lib/utils';
import type { SalesReportData } from '../api/types';
import { salesMoney, salesCount } from '../utils';
const cards = [
  { key: 'total_profit_amount', label: 'Total profit', color: 'border-success/20 bg-success/5' },
  { key: 'total_sales_amount', label: 'Sales amount', color: 'border-primary/15 bg-primary/5' },
  { key: 'total_vendor_amount', label: 'Vendor amount', color: 'border-border bg-muted/30' },
  { key: 'total_refund_amount', label: 'Refund amount', color: 'border-warning/20 bg-warning/5' },
  { key: 'total_due_amount', label: 'Due amount', color: 'border-destructive/20 bg-destructive/5' },
  { key: 'total_sales', label: 'Total bookings', color: 'border-primary/15 bg-primary/5' }
] as const;
export function SalesSummary({
  data,
  loading,
  group = false
}: {
  data?: SalesReportData<unknown>;
  group?: boolean;
  loading: boolean;
}) {
  return (
    <section
      aria-label='Sales report totals'
      aria-busy={loading}
      className={cn(
        'grid grid-cols-2 gap-2',
        group ? 'xl:grid-cols-4' : 'sm:grid-cols-3 xl:grid-cols-6'
      )}
    >
      {cards
        .filter(
          (card) =>
            !group || (card.key !== 'total_refund_amount' && card.key !== 'total_due_amount')
        )
        .map((card) => (
          <div key={card.key} className={cn('min-w-0 rounded-lg border px-3 py-2', card.color)}>
            <p className='text-[11px] text-muted-foreground'>{card.label}</p>
            <p
              className={cn(
                'mt-1 break-words text-sm font-semibold tabular-nums',
                card.key === 'total_due_amount' && 'text-destructive',
                card.key === 'total_profit_amount' &&
                  Number(data?.total_profit_amount) < 0 &&
                  'text-destructive'
              )}
            >
              {loading
                ? '-'
                : card.key === 'total_sales'
                  ? salesCount(data?.total_sales)
                  : salesMoney(data?.[card.key])}
            </p>
          </div>
        ))}
    </section>
  );
}
