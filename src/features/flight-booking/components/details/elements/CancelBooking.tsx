'use client';
import { LoadingButton as Button } from '@/components/ui/loading-button';
import React, { useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

import { useQueryClient } from '@tanstack/react-query';
import { invalidateBookingRecords } from '@/features/flight-booking/api/service';
import { Icons } from '@/components/icons';
import { toast } from 'sonner';
import { CircleX } from 'lucide-react';
import { cancelBooking } from '@/features/flight-booking/api/service';

const CancelBooking = ({ id }: { id: string }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const queryClient = useQueryClient();
  const handleDelete = async () => {
    setLoading(true);
    try {
      const result = await cancelBooking(Number(id));
      toast.success(result.message || 'Booking cancelled');
      setOpen(false);
      await invalidateBookingRecords(queryClient);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Cancellation failed');
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className='flex justify-end'>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant='outline' className='text-destructive' />}>
          <CircleX size={17} className='text-[#ff0000] dark:text-destructive' />
          Cancel Booking
        </PopoverTrigger>
        <PopoverContent className=' w-full'>
          <p className='text-xs'>Are you sure? you want to cancel this booking</p>
          <div className='mt-4 flex  justify-end gap-2'>
            <Button
              size='sm'
              className='h-7 bg-secondary text-white dark:text-secondary-foreground'
              onClick={() => setOpen(false)}
            >
              No
            </Button>
            <Button
              size='sm'
              className='h-7 '
              variant={'destructive'}
              onClick={handleDelete}
              disabled={loading}
            >
              {loading ? <Icons.spinner className='mr-2 h-4 w-4 animate-spin' /> : 'Yes'}
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default CancelBooking;
