'use client';

import { useState, type ComponentProps } from 'react';
import { IconEye, IconEyeOff } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function PasswordInput({ className, disabled, ...props }: ComponentProps<typeof Input>) {
  const [visible, setVisible] = useState(false);

  return (
    <div className='relative'>
      <Input
        {...props}
        type={visible ? 'text' : 'password'}
        disabled={disabled}
        className={cn('pr-9', className)}
      />
      <Button
        type='button'
        variant='ghost'
        size='icon-sm'
        disabled={disabled}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className='absolute top-1/2 right-1 size-6 -translate-y-1/2 text-muted-foreground'
        onClick={() => setVisible((value) => !value)}
      >
        {visible ? <IconEyeOff aria-hidden /> : <IconEye aria-hidden />}
      </Button>
    </div>
  );
}
