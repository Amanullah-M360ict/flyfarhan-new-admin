import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
export const groupMoney = (value: unknown) =>
  Number(value ?? 0).toLocaleString('en-BD', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
export const groupDate = (value?: string | null, time = false) => {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : time
      ? date.toLocaleString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};
const tripNames: Record<string, string> = {
  ONE_WAY: 'One way',
  ROUND_TRIP: 'Round trip',
  MULTI_CITY: 'Multi city'
};
export const tripName = (value?: string) => tripNames[value ?? ''] || value || '-';
export const groupBookingStatuses = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'issued', label: 'Issued' },
  { value: 'hold', label: 'Hold' },
  { value: 'cancelled', label: 'Cancelled' }
];
export function GroupBookingStatus({ status }: { status: string }) {
  return (
    <Badge
      variant='outline'
      className={cn(
        'capitalize',
        status === 'issued'
          ? 'border-success/20 bg-success/10 text-success-foreground'
          : status === 'cancelled'
            ? 'border-destructive/20 bg-destructive/10 text-destructive'
            : status === 'processing' || status === 'hold'
              ? 'border-warning/20 bg-warning/10 text-warning-foreground'
              : 'border-primary/20 bg-primary/10 text-primary'
      )}
    >
      {status || '-'}
    </Badge>
  );
}
