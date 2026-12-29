import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { SupportMessage } from '../api/types';
import { attachmentUrl, attachmentName, supportDate } from '../utils';
export function SupportMessageBubble({ message }: { message: SupportMessage }) {
  const mine = message.sender.toLowerCase() === 'admin';
  return (
    <div className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
      <article
        className={cn(
          'max-w-[88%] space-y-2 rounded-2xl border px-3 py-2 text-xs',
          mine
            ? 'border-primary/30 bg-primary text-primary-foreground'
            : 'border-border/40 bg-muted'
        )}
      >
        <p className='font-medium capitalize'>{message.sender || 'Support'}</p>
        <p className='whitespace-pre-wrap break-words [overflow-wrap:anywhere]'>
          {message.message}
        </p>
        {message.attachment?.map((file, index) => {
          const url = attachmentUrl(file.file);
          if (!url) return null;
          const image =
            file.type?.startsWith('image') ||
            /\.(png|jpe?g|webp|gif|avif)(?:\?|$)/i.test(file.file);
          return (
            <a
              key={file.file + '-' + index}
              href={url}
              target='_blank'
              rel='noopener noreferrer'
              className='block rounded-lg border border-current/20 p-2 underline underline-offset-2'
            >
              {image ? (
                <Image
                  src={url}
                  unoptimized
                  width={280}
                  height={180}
                  alt='Support attachment'
                  className='max-h-44 w-auto rounded-md object-contain'
                />
              ) : (
                attachmentName(url)
              )}
              <span className='mt-1 block text-[10px]'>Open attachment</span>
            </a>
          );
        })}
        <p className='text-right text-[10px] opacity-75'>{supportDate(message.created_at)}</p>
      </article>
    </div>
  );
}
