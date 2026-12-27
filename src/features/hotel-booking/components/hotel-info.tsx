import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
export function HotelStatus({ status }: { status?: string }) {
  const value = status?.toLowerCase();
  return (
    <Badge
      variant='outline'
      className={cn(
        'text-[10px] capitalize',
        value === 'cancelled'
          ? 'border-destructive/20 bg-destructive/10 text-destructive'
          : value === 'confirmed' || value === 'booked'
            ? 'border-primary/20 bg-primary/10 text-primary'
            : 'bg-muted/50'
      )}
    >
      {status || 'Unknown'}
    </Badge>
  );
}
export function HotelInfo({ title, values }: { title: string; values: Record<string, ReactNode> }) {
  return (
    <section className='overflow-hidden rounded-lg border bg-card'>
      <h2 className='border-b bg-muted/50 px-3 py-2 text-xs font-semibold'>{title}</h2>
      <dl className='grid grid-cols-2 gap-x-4 gap-y-2 p-3'>
        {Object.entries(values).map(([label, value]) => (
          <div key={label} className='min-w-0'>
            <dt className='text-[11px] text-muted-foreground'>{label}</dt>
            <dd className='mt-0.5 break-words text-xs'>
              {value == null || value === '' ? '-' : value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
