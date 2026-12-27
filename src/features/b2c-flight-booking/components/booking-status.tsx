import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
export function BookingStatus({ status }: { status?: string }) {
  const value = status?.toLowerCase();
  return (
    <Badge
      variant='outline'
      className={cn(
        'text-[10px] capitalize',
        ['issued', 'booked'].includes(value || '')
          ? 'border-primary/20 bg-primary/10 text-primary'
          : ['booking-cancelled', 'cancelled', 'cancel_requested', 'void'].includes(value || '')
            ? 'border-destructive/20 bg-destructive/10 text-destructive'
            : 'bg-muted/50'
      )}
    >
      {status || 'Unknown'}
    </Badge>
  );
}
