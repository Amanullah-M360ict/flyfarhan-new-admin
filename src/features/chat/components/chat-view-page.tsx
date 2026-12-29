'use client';
import { Suspense } from 'react';
import { BookingSupportPage } from '@/features/booking-support/components/booking-support-page';
export default function ChatViewPage() {
  return (
    <Suspense
      fallback={
        <p role='status' className='p-4 text-xs'>
          Loading booking support...
        </p>
      }
    >
      <BookingSupportPage />
    </Suspense>
  );
}
