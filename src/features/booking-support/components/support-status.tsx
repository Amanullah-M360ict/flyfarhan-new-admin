import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { isClosed } from '../utils';
export function SupportStatus({ status }: { status: string }) {
  return (
    <Badge
      variant='outline'
      className={cn(
        'capitalize text-[10px]',
        isClosed(status)
          ? 'border-border bg-muted text-muted-foreground'
          : 'border-primary/20 bg-primary/10 text-primary'
      )}
    >
      {status || 'Unknown'}
    </Badge>
  );
}
