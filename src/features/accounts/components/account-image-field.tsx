'use client';
import { useEffect, useId, useState } from 'react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { adminPhotoUrl } from '@/features/auth/utils/profile-photo';
export function AccountImageField({
  label,
  files,
  onChange,
  existing,
  disabled
}: {
  label: string;
  files: File[];
  onChange: (files: File[]) => void;
  existing?: string | null;
  disabled: boolean;
}) {
  const id = useId(),
    [preview, setPreview] = useState(''),
    [error, setError] = useState('');
  const file = files[0];
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview]
  );
  const src = preview || adminPhotoUrl(existing);
  return (
    <div className='space-y-1.5'>
      <Label htmlFor={id}>{label}</Label>
      <div className='flex items-center gap-3'>
        {src && (
          <Image
            src={src}
            alt={label + ' preview'}
            width={48}
            height={48}
            unoptimized
            className='size-12 rounded border bg-background object-contain'
          />
        )}
        <div className='min-w-0 flex-1'>
          <Input
            id={id}
            type='file'
            accept='image/*'
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={id + '-help'}
            onChange={(event) => {
              const next = event.target.files?.[0];
              event.target.value = '';
              if (!next) return;
              if (!next.type.startsWith('image/') || !next.size || next.size > 5 * 1024 * 1024) {
                setError('Choose an image up to 5 MB.');
                return;
              }
              setError('');
              setPreview(URL.createObjectURL(next));
              onChange([next]);
            }}
          />
          <p id={id + '-help'} className='mt-1 text-xs text-muted-foreground'>
            {existing ? 'Current image stays unless replaced. ' : 'Optional. '}Image up to 5 MB.
          </p>
        </div>
        {file && (
          <Button
            type='button'
            size='xs'
            variant='ghost'
            disabled={disabled}
            onClick={() => {
              setPreview('');
              onChange([]);
              setError('');
            }}
            aria-label={'Clear selected ' + label}
          >
            Clear
          </Button>
        )}
      </div>
      {error && (
        <p role='alert' className='text-xs text-destructive'>
          {error}
        </p>
      )}
    </div>
  );
}
