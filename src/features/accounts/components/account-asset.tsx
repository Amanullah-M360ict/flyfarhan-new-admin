import Image from 'next/image';
import { adminPhotoUrl } from '@/features/auth/utils/profile-photo';
export function AccountAsset({ path, label }: { path?: string | null; label: string }) {
  const src = adminPhotoUrl(path);
  if (!src) return <span className='text-muted-foreground'>-</span>;
  return (
    <a
      href={src}
      target='_blank'
      rel='noreferrer'
      aria-label={'View ' + label}
      className='inline-flex rounded border border-border/60 bg-background p-1'
    >
      <Image
        src={src}
        alt={label}
        width={36}
        height={36}
        unoptimized
        className='size-9 object-contain'
      />
    </a>
  );
}
