import { LoadingButton as Button } from '@/components/ui/loading-button';

import { cn } from '@/lib/utils';
import { RotateCcw } from 'lucide-react';

import { useQueryClient } from '@tanstack/react-query';
import { invalidateBookingRecords } from '@/features/flight-booking/api/service';
import React, { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { RefreshB2bFlightBooking } from '@/features/flight-booking/api';

const RefreshBooking = ({ id }: { id: number }) => {
  const [loading, setLoading] = useState(false);

  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();
  const handleRefresh = async () => {
    setLoading(true);
    try {
      const response = await RefreshB2bFlightBooking(id);
      if (!response.success) {
        setLoading(false);
        toast.error(response.message);
      } else {
        toast.success(response.message);
        startTransition(() => void invalidateBookingRecords(queryClient));
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to refresh booking');
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div>
      <Button
        onClick={handleRefresh}
        className='flex items-center gap-2 rounded border-none p-4 px-3 text-sm capitalize shadow-none'
        variant={'outline'}
        disabled={loading || isPending}
      >
        <RotateCcw
          size={17}

          className={cn(
            'text-[#1D4ED8] dark:text-primary',
            (loading || isPending) && 'animate-spin'
          )}
        />{' '}
        Refresh
      </Button>
    </div>
  );
};

export default RefreshBooking;
