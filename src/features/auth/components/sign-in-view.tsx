import { FarhanLogo } from '@/components/farhan-logo';
import { cn } from '@/lib/utils';
import FarhanAuthFlow from './farhan-auth-flow';
import { Metadata } from 'next';

import { InteractiveGridPattern } from './interactive-grid';

export const metadata: Metadata = {
  title: 'Authentication',
  description: 'Fly Farhan admin authentication.'
};

export default function SignInViewPage() {
  return (
    <div className='relative flex min-h-screen flex-col items-center justify-center overflow-hidden md:grid lg:max-w-none lg:grid-cols-2 lg:px-0'>
      <div className='relative hidden h-full flex-col p-10 lg:flex dark:border-r'>
        <div className='absolute inset-0 bg-sidebar' />
        <div className='text-sidebar-foreground relative z-20 flex items-center text-lg font-medium'>
          <FarhanLogo className='w-48' />
        </div>
        <InteractiveGridPattern
          className={cn(
            'mask-[radial-gradient(400px_circle_at_center,white,transparent)]',
            'inset-x-0 inset-y-[0%] h-full skew-y-12'
          )}
        />
        <div className='text-sidebar-foreground relative z-20 mt-auto'>
          <p className='text-lg font-medium'>Farhan Tours &amp; Travels</p>
          <p className='text-sidebar-foreground/70 text-sm'>
            Flight bookings, agencies and travel operations.
          </p>
        </div>
      </div>
      <div className='flex h-full items-center justify-center p-4 lg:p-8'>
        <div className='flex w-full max-w-md flex-col items-center justify-center space-y-6'>
          <div className='lg:hidden'>
            <FarhanLogo className='w-44' />
          </div>
          <FarhanAuthFlow />
        </div>
      </div>
    </div>
  );
}
