'use client';
import { useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAppForm } from '@/lib/form';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Icons } from '@/components/icons';
import type { SupportDraft } from '../api/types';
import { supportMutations, supportQueries } from '../api/queries';
export function SupportComposer({
  id,
  draft,
  onDraftChange
}: {
  id: number;
  draft: SupportDraft;
  onDraftChange: (draft: SupportDraft) => void;
}) {
  const [file, setFile] = useState<File | null>(draft.file),
    [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null),
    busy = useRef(false),
    client = useQueryClient();
  const mutation = useMutation(supportMutations.reply());
  const form = useAppForm({
    defaultValues: { message: draft.message },
    onSubmit: async ({ value }) => {
      if (busy.current) return;
      if (!value.message.trim() && (!file || file.size === 0)) {
        setError('Enter a message or attach a file');
        return;
      }
      busy.current = true;
      setError('');
      try {
        await mutation.mutateAsync({ id, message: value.message, file });
        form.reset({ message: '' });
        onDraftChange({ message: '', file: null });
        setFile(null);
        if (input.current) input.current.value = '';
        toast.success('Reply sent');
        await client.invalidateQueries({ queryKey: supportQueries.all() });
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unable to send reply');
      } finally {
        busy.current = false;
      }
    }
  });
  return (
    <form
      aria-label='Support reply'
      className='space-y-2 rounded-2xl border border-border/40 bg-background/80 p-3'
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField
        name='message'
        children={(field) => (
          <field.TextareaField
            label='Reply'
            rows={2}
            disabled={mutation.isPending}
            placeholder='Write a reply...'
            onChangeCapture={(event) => onDraftChange({ message: event.currentTarget.value, file })}
            onKeyDown={(event) => {
              if (
                (event.ctrlKey || event.metaKey) &&
                event.key === 'Enter' &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                void form.handleSubmit();
              }
            }}
          />
        )}
      />
      {file && (
        <div className='flex items-center justify-between gap-2 rounded-lg bg-muted px-2 py-1 text-xs'>
          <span className='truncate'>{file.name}</span>
          <Button
            type='button'
            size='xs'
            variant='ghost'
            disabled={mutation.isPending}
            onClick={() => {
              setFile(null);
              onDraftChange({ message: form.state.values.message, file: null });
              if (input.current) input.current.value = '';
            }}
          >
            Remove
          </Button>
        </div>
      )}
      {error && (
        <p role='alert' className='text-xs text-destructive'>
          {error}
        </p>
      )}
      <div className='flex items-center justify-between gap-2'>
        <span className='text-[10px] text-muted-foreground'>Ctrl / Cmd + Enter to send</span>
        <div className='flex gap-2'>
          <input
            ref={input}
            type='file'
            aria-label='Attach support file'
            className='hidden'
            disabled={mutation.isPending}
            onChange={(e) => {
              const next = e.target.files?.[0] ?? null;
              setFile(next);
              onDraftChange({ message: form.state.values.message, file: next });
            }}
          />
          <Button
            type='button'
            variant='outline'
            size='sm'
            disabled={mutation.isPending}
            onClick={() => input.current?.click()}
          >
            <Icons.paperclip className='size-3.5' />
            Attach
          </Button>
          <LoadingButton type='submit' size='sm' loading={mutation.isPending}>
            <Icons.send className='size-3.5' />
            Send reply
          </LoadingButton>
        </div>
      </div>
    </form>
  );
}
