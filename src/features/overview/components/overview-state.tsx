'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export function OverviewState({
  title,
  pending,
  error,
  retry
}: {
  title: string;
  pending?: boolean;
  error?: string;
  retry?: () => void;
}) {
  return (
    <Card size='sm' className='h-full min-w-0'>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className='flex min-h-16 flex-1 items-center justify-center py-3'>
        {pending ? (
          <span role='status' className='text-muted-foreground flex items-center gap-2 text-sm'>
            <Spinner />
            Loading...
          </span>
        ) : (
          <div className='space-y-2 text-center'>
            <p className='text-muted-foreground text-sm'>{error || 'No data available'}</p>
            {retry && (
              <Button size='sm' variant='outline' onClick={retry}>
                Retry
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
