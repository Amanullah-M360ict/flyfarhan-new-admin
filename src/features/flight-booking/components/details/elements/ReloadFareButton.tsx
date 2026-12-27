/* oxlint-disable shadcn/no-raw-colors -- Original flight booking document palette. */
'use client';

import { LoadingButton as Button } from '@/components/ui/loading-button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { formatNumber } from '@/features/flight-booking/utils';
import { RefreshCw, TrendingDown, TrendingUp, Minus } from 'lucide-react';

import { useQueryClient } from '@tanstack/react-query';
import { invalidateBookingRecords } from '@/features/flight-booking/api/service';
import React, { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { FareReloadResult, ReloadFareB2bFlightBooking } from '@/features/flight-booking/api';

type Props = {
  bookingId: number;
};

const ReloadFareButton = ({ bookingId }: Props) => {
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<FareReloadResult | null>(null);
  const [isResultOpen, setIsResultOpen] = useState(false);

  const handleReload = async () => {
    setLoading(true);
    try {
      const response = await ReloadFareB2bFlightBooking(bookingId);

      if (!response.success) {
        // 400 → provider unsupported; other errors → show message
        toast.error(response.message || 'Fare reload failed');
        return;
      }

      setResult(response.data!);
      setIsResultOpen(true);
      toast.success(response.message || 'Fare reloaded successfully');

      // Refresh booking detail in background
      startTransition(() => void invalidateBookingRecords(queryClient));
    } catch {
      toast.error('Fare reload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const diff = result ? result.total - result.previous_total : 0;
  const isIncrease = diff > 0;
  const isDecrease = diff < 0;
  const isUnchanged = diff === 0;

  return (
    <>
      <Button
        onClick={handleReload}
        disabled={loading || isPending}
        loading={loading || isPending}
        className='flex items-center gap-2 rounded border-none p-4 px-3 text-sm capitalize shadow-none'
        variant='outline'
      >
        <RefreshCw size={16} className='text-[#7c3aed] dark:text-primary' />
        Reload Fare
      </Button>

      {/* Result Dialog */}
      <Dialog open={isResultOpen} onOpenChange={setIsResultOpen}>
        <DialogContent className='sm:max-w-lg'>
          <DialogHeader>
            <DialogTitle>Fare Reload Result</DialogTitle>
          </DialogHeader>

          {result && (
            <div className='space-y-4 text-sm'>
              {/* Total summary */}
              <div className='rounded-lg border p-4'>
                <div className='mb-3 flex items-center justify-between'>
                  <span className='text-gray-500 dark:text-muted-foreground'>Previous Total</span>
                  <span className='font-medium'>{formatNumber(result.previous_total)} BDT</span>
                </div>
                <div className='mb-3 flex items-center justify-between'>
                  <span className='text-gray-500 dark:text-muted-foreground'>New Total</span>
                  <span className='font-medium text-blue-700 dark:text-primary'>
                    {formatNumber(result.total)} BDT
                  </span>
                </div>
                <div className='flex items-center justify-between border-t pt-3'>
                  <span className='font-semibold'>Difference</span>
                  <span
                    className={`flex items-center gap-1 font-bold ${
                      isIncrease
                        ? 'text-red-600 dark:text-red-300'
                        : isDecrease
                          ? 'text-green-600 dark:text-emerald-300'
                          : 'text-gray-500 dark:text-muted-foreground'
                    }`}
                  >
                    {isIncrease && <TrendingUp size={16} />}
                    {isDecrease && <TrendingDown size={16} />}
                    {isUnchanged && <Minus size={16} />}
                    {isIncrease && '+'}
                    {formatNumber(Math.abs(diff))} BDT
                    {isUnchanged && ' (No change)'}
                  </span>
                </div>
              </div>

              {/* Due */}
              <div className='flex items-center justify-between rounded-lg bg-amber-50 dark:bg-amber-950/40 px-4 py-2 text-amber-800 dark:text-amber-200'>
                <span className='font-medium'>Remaining Due</span>
                <span className='font-bold'>{formatNumber(result.due)} BDT</span>
              </div>

              {/* Per-passenger breakdown */}
              {result.passengers && result.passengers.length > 0 && (
                <div>
                  <p className='mb-2 font-medium text-gray-700 dark:text-foreground'>
                    Per-Passenger Fare Change
                  </p>
                  <div className='overflow-x-auto'>
                    <table className='w-full border text-xs'>
                      <thead className='bg-gray-50 dark:bg-muted/30'>
                        <tr>
                          <th className='border px-2 py-1 text-left'>Pax ID</th>
                          <th className='border px-2 py-1 text-right'>Old Payable</th>
                          <th className='border px-2 py-1 text-right'>New Payable</th>
                          <th className='border px-2 py-1 text-right'>Diff</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.passengers.map((p) => {
                          const pDiff = p.newFare.payable - p.oldFare.payable;
                          return (
                            <tr
                              key={p.id}
                              className='odd:bg-white dark:odd:bg-card even:bg-gray-50 dark:even:bg-muted/30'
                            >
                              <td className='border px-2 py-1'>{p.id}</td>
                              <td className='border px-2 py-1 text-right'>
                                {formatNumber(p.oldFare.payable)}
                              </td>
                              <td className='border px-2 py-1 text-right font-medium text-blue-700 dark:text-primary'>
                                {formatNumber(p.newFare.payable)}
                              </td>
                              <td
                                className={`border px-2 py-1 text-right font-semibold ${
                                  pDiff > 0
                                    ? 'text-red-600 dark:text-red-300'
                                    : pDiff < 0
                                      ? 'text-green-600 dark:text-emerald-300'
                                      : 'text-gray-400 dark:text-muted-foreground'
                                }`}
                              >
                                {pDiff > 0 ? '+' : ''}
                                {formatNumber(pDiff)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className='flex justify-end'>
                <Button onClick={() => setIsResultOpen(false)}>Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ReloadFareButton;
