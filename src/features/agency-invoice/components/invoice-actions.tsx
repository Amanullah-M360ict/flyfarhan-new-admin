'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { IconCalendarTime, IconCash } from '@tabler/icons-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { clearInvoiceDue, invalidateInvoice, updateInvoiceDue, invoiceKey } from '../api/service';
import { invoiceMoney } from '../utils';

export function DueTimeUpdate({ id, currentDate }: { id: number; currentDate?: string | null }) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState('');
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: (value: string) => updateInvoiceDue(id, value),
    onSuccess: async (result) => {
      toast.success(result.message || 'Due clear time updated');
      setOpen(false);
      await invalidateInvoice(client, id);
    },
    onError: (error) => toast.error(error.message)
  });
  return (
    <>
      <Button
        size='sm'
        className='bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-500'
        onClick={() => {
          setDate(currentDate?.replace(' ', 'T').slice(0, 16) ?? '');
          setOpen(true);
        }}
      >
        <IconCalendarTime /> Due time
      </Button>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!mutation.isPending) setOpen(value);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update due clear time</DialogTitle>
            <DialogDescription>Invoice #{id}</DialogDescription>
          </DialogHeader>
          <form
            className='space-y-4'
            onSubmit={(event) => {
              event.preventDefault();
              if (date && !mutation.isPending) mutation.mutate(date);
            }}
          >
            <div className='space-y-2'>
              <Label htmlFor={'due-date-' + id}>Due clear last date and time</Label>
              <Input
                id={'due-date-' + id}
                type='datetime-local'
                required
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                disabled={mutation.isPending}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <LoadingButton type='submit' disabled={!date} loading={mutation.isPending}>
                Update due time
              </LoadingButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function InvoicePayment({ id, due }: { id: number; due: string }) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const client = useQueryClient();
  const dueAmount = Number(due);
  const numericAmount = Number(amount);
  const valid =
    amount.trim() !== '' &&
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    numericAmount <= dueAmount;
  const mutation = useMutation({
    mutationFn: (value: number) => clearInvoiceDue(id, value),
    retry: false,
    onSuccess: async (result) => {
      toast.success(result.message || 'Payment recorded successfully');
      setOpen(false);
      setAmount('');
      await invalidateInvoice(client, id);
    },
    onError: async (error) => {
      toast.error(error.message);
      await client.invalidateQueries({ queryKey: [...invoiceKey, 'detail', id] });
    }
  });
  return (
    <>
      <Button
        size='sm'
        onClick={() => {
          setAmount(String(dueAmount));
          setOpen(true);
        }}
      >
        <IconCash /> Make Payment
      </Button>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!mutation.isPending) setOpen(value);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear due amount</DialogTitle>
            <DialogDescription>Current balance due: {invoiceMoney(due)}</DialogDescription>
          </DialogHeader>
          <form
            className='space-y-4'
            onSubmit={(event) => {
              event.preventDefault();
              if (valid && !mutation.isPending) mutation.mutate(numericAmount);
            }}
          >
            <div className='space-y-2'>
              <Label htmlFor={'invoice-payment-' + id}>Payment amount (BDT)</Label>
              <Input
                id={'invoice-payment-' + id}
                type='number'
                min='0.01'
                max={dueAmount}
                step='0.01'
                required
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                disabled={mutation.isPending}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <LoadingButton type='submit' loading={mutation.isPending} disabled={!valid}>
                Make Payment
              </LoadingButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
