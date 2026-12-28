'use client';
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAppForm } from '@/lib/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';
import { groupFareRequest } from '../api/service';
import { invalidateFares } from '../api/queries';
export function FareEditableCell({
  id,
  value,
  field,
  canWrite,
  disabled
}: {
  id: number;
  value: string | number;
  field: string;
  canWrite: boolean;
  disabled: boolean;
}) {
  const [editing, setEditing] = useState(false);
  if (editing)
    return <CellEditor id={id} value={value} field={field} onClose={() => setEditing(false)} />;
  if (!canWrite) return <span>{value ?? '-'}</span>;
  return (
    <Button
      type='button'
      variant='ghost'
      className='group h-8 rounded px-2 text-sm font-medium hover:bg-primary/5'
      disabled={disabled}
      title={'Click to edit ' + field.replaceAll('_', ' ')}
      onClick={() => setEditing(true)}
    >
      {value === '' ? '-' : value}
      <Icons.edit
        aria-hidden
        className='size-3 text-primary opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
      />
    </Button>
  );
}
function CellEditor({
  id,
  value,
  field,
  onClose
}: {
  id: number;
  value: string | number;
  field: string;
  onClose: () => void;
}) {
  const client = useQueryClient(),
    busy = useRef(false),
    cancelled = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  const numeric = field !== 'pnr';
  const mutation = useMutation({
    mutationFn: (next: string | number) =>
      groupFareRequest('/' + id, { method: 'PATCH', body: JSON.stringify({ [field]: next }) }),
    onSuccess: async (result) => {
      toast.success(result.message || 'Updated successfully');
      onClose();
      await invalidateFares(client);
    },
    onError: (error) => toast.error(error.message)
  });
  const form = useAppForm({
    defaultValues: { value: String(value ?? '') },
    onSubmit: async ({ value: next }) => {
      if (busy.current || cancelled.current) return;
      if (next.value === String(value ?? '')) {
        onClose();
        return;
      }
      const amount = Number(next.value);
      if (
        numeric &&
        (!next.value.trim() ||
          !Number.isFinite(amount) ||
          amount < 0 ||
          (field !== 'b2b_price' && !Number.isInteger(amount)))
      ) {
        toast.error('Enter a valid non-negative value');
        return;
      }
      busy.current = true;
      try {
        await mutation.mutateAsync(numeric ? amount : next.value.trim()).catch(() => {});
      } finally {
        busy.current = false;
      }
    }
  });
  return (
    <form
      aria-label={'Edit ' + field.replaceAll('_', ' ')}
      className='w-28 [&_label]:sr-only'
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.Field
        name='value'
        children={(input) => (
          <Input
            aria-label={field.replaceAll('_', ' ')}
            value={input.state.value}
            onChange={(event) => input.handleChange(event.target.value)}
            onBlur={() => {
              input.handleBlur();
              if (!cancelled.current) void form.handleSubmit();
            }}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault();
                cancelled.current = true;
                onClose();
              }
            }}
            inputMode={numeric ? 'decimal' : 'text'}
            ref={inputRef}
            disabled={mutation.isPending}
            className='h-8 rounded-md text-sm'
          />
        )}
      />
    </form>
  );
}
