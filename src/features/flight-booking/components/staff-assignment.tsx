'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { useState } from 'react';

import { Button } from '@/components/ui/button';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';

import { toast } from 'sonner';
import { bookingKey, GetAllStaff, assignStaff } from '../api/service';

export function StaffAssignment({ id }: { id: number }) {
  const [open, setOpen] = useState(false);
  const client = useQueryClient();
  const query = useQuery({
    queryKey: [...bookingKey, 'staff'],
    queryFn: ({ signal }) => GetAllStaff(signal),
    enabled: open,
    staleTime: 60_000
  });
  const mutation = useMutation({
    mutationFn: (staffId: number) => assignStaff(id, staffId),
    onSuccess: async () => {
      toast.success('Staff assigned');
      setOpen(false);
      await client.invalidateQueries({ queryKey: [...bookingKey, 'list'] });
    },
    onError: (error) => toast.error(error.message)
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button size='xs' variant='outline' />}>Assign</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign staff</DialogTitle>
        </DialogHeader>
        {query.isPending ? (
          <p>Loading staff…</p>
        ) : query.isError ? (
          <Button onClick={() => void query.refetch()}>Retry</Button>
        ) : (
          <div className='max-h-80 overflow-auto space-y-1'>
            {query.data?.data
              ?.filter((staff) => staff.status)
              .map((staff) => (
                <Button
                  key={staff.id}
                  variant='outline'
                  className='w-full justify-between'
                  disabled={mutation.isPending}
                  onClick={() => mutation.mutate(staff.id)}
                >
                  {staff.username}
                  <span className='text-muted-foreground text-xs'>{staff.role}</span>
                </Button>
              ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
