import Image from 'next/image';
import { cn } from '@/lib/utils';

export function FarhanLogo({ className }: { className?: string }) {
  return (
    <>
      <Image
        src='/fly-farhan-2.png'
        alt='Fly Farhan'
        width={754}
        height={169}
        className={cn('h-auto w-40 dark:hidden', className)}
      />
      <Image
        src='/fly-farhan-light.png'
        alt='Fly Farhan'
        width={1067}
        height={238}
        className={cn('hidden h-auto w-40 dark:block', className)}
      />
    </>
  );
}
