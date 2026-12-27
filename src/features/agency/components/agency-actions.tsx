'use client';
import { useState } from 'react';
import Image from 'next/image';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { hostedImage } from '@/features/flight-booking/utils';
import { agencyRequest, invalidateAgencies } from '../api/service';
export function AgencyToggle({
  id,
  value,
  kind = 'status',
  disabled = false
}: {
  id: number;
  value: boolean;
  kind?: 'status' | 'reputation' | 'user';
  disabled?: boolean;
}) {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (next: boolean) => {
      const body = new FormData();
      body.append(
        kind === 'reputation' ? 'reputation' : 'status',
        kind === 'reputation'
          ? next
            ? 'OKAY'
            : 'UNDER_REVIEW'
          : kind === 'user'
            ? next
              ? '1'
              : '0'
            : String(next)
      );
      return agencyRequest('/' + (kind === 'user' ? 'user/' : '') + id, { method: 'PATCH', body });
    },
    onSuccess: async (result) => {
      toast.success(result.message || 'Updated');
      await invalidateAgencies(client);
    },
    onError: (error) => toast.error(error.message)
  });
  return (
    <div className='flex items-center gap-2'>
      <Switch
        aria-label={
          kind === 'reputation'
            ? 'Agency reputation'
            : kind === 'user'
              ? 'User status'
              : 'Agency status'
        }
        checked={value}
        disabled={disabled || mutation.isPending}
        onCheckedChange={(next) => {
          if (!mutation.isPending) mutation.mutate(next);
        }}
      />
      <span className='text-xs'>
        {kind === 'reputation' ? (value ? 'Okay' : 'Under review') : value ? 'Active' : 'Inactive'}
      </span>
    </div>
  );
}
export function AgencyConfirm({
  label,
  title,
  description,
  path,
  method = 'POST',
  onSuccess
}: {
  label: string;
  title: string;
  description: string;
  path: string;
  method?: 'POST' | 'DELETE';
  onSuccess?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => agencyRequest(path, { method }),
    onSuccess: async (result) => {
      toast.success(result.message || 'Completed');
      setOpen(false);
      onSuccess?.();
      await invalidateAgencies(client);
    },
    onError: (error) => toast.error(error.message)
  });
  return (
    <>
      <Button
        size='sm'
        variant={method === 'DELETE' ? 'destructive' : 'outline'}
        onClick={() => setOpen(true)}
      >
        {label}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!mutation.isPending) setOpen(next);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <div className='flex justify-end gap-2'>
            <Button variant='outline' disabled={mutation.isPending} onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <LoadingButton
              variant={method === 'DELETE' ? 'destructive' : 'default'}
              loading={mutation.isPending}
              onClick={() => {
                if (!mutation.isPending) mutation.mutate();
              }}
            >
              Confirm
            </LoadingButton>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function AgencyDocument({ path, label }: { path?: string; label: string }) {
  const [open, setOpen] = useState(false);
  const url = hostedImage(path || '');
  if (!url) return <span className='text-xs text-muted-foreground'>Not provided</span>;
  const pdf = /\.pdf(?:\?|$)/i.test(url);
  return (
    <>
      <Button size='sm' variant='outline' onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-[900px]'>
          <DialogHeader>
            <DialogTitle>{label}</DialogTitle>
          </DialogHeader>
          {pdf ? (
            <object
              data={url}
              type='application/pdf'
              aria-label={label}
              className='h-[65dvh] w-full rounded-md border'
            >
              <a href={url} target='_blank' rel='noreferrer'>
                Open {label}
              </a>
            </object>
          ) : (
            <Image
              src={url}
              alt={label}
              width={1200}
              height={900}
              unoptimized
              className='max-h-[65dvh] w-full object-contain'
            />
          )}
          <a href={url} target='_blank' rel='noreferrer' className='text-sm text-primary underline'>
            Open document
          </a>
        </DialogContent>
      </Dialog>
    </>
  );
}
