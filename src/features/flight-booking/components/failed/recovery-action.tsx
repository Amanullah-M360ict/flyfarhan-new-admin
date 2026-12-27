'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

export default function RecoveryAction({
  attemptId,
  outcomeConfirmed
}: {
  attemptId: number;
  outcomeConfirmed: boolean;
}) {
  const [verified, setVerified] = useState(outcomeConfirmed);

  return (
    <div className='space-y-3 rounded-lg border border-chart-3/40 bg-chart-3/10 p-4 text-foreground bg-chart-3/10 text-foreground'>
      <div className='flex gap-2'>
        {outcomeConfirmed ? (
          <CheckCircle2 className='mt-0.5 h-5 w-5 shrink-0' />
        ) : (
          <AlertTriangle className='mt-0.5 h-5 w-5 shrink-0' />
        )}
        <div>
          <p className='font-semibold'>
            {outcomeConfirmed ? 'Provider failure is confirmed' : 'Provider outcome is uncertain'}
          </p>
          <p className='mt-1 text-sm'>
            {outcomeConfirmed
              ? 'Review the saved fare and traveler data before creating the linked manual booking.'
              : 'A timeout or transport error does not prove that no booking exists. Verify with the provider before continuing.'}
          </p>
        </div>
      </div>
      {!outcomeConfirmed && (
        <label
          htmlFor='provider-verified'
          className='flex cursor-pointer items-start gap-2 text-sm font-medium'
        >
          <Checkbox
            id='provider-verified'
            checked={verified}
            onCheckedChange={(checked) => setVerified(checked === true)}
          />
          <span>I verified with the provider that no booking was created.</span>
        </label>
      )}
      {verified ? (
        <Link
          className={buttonVariants({ size: 'sm' })}
          href={`/dashboard/flight-booking/manual-booking?failedAttemptId=${attemptId}&providerVerified=true`}
        >
          Review data and create manual booking
        </Link>
      ) : (
        <Button size='sm' disabled>
          Review data and create manual booking
        </Button>
      )}
    </div>
  );
}
