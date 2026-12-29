'use client';
import { z } from 'zod';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { codes } from '../utils';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useAppForm } from '@/lib/form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from '@/components/ui/dialog';
import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import type { MutationInput } from '../api/types';
import { useSaveCommission } from '../hooks/use-save-commission';
import type { EditorField } from './editor-config';
import { CodePicker } from './code-picker';
export function CommissionEditor({
  title,
  fields,
  build,
  onClose,
  extra,
  skipUnchanged = false
}: {
  title: string;
  fields: EditorField[];
  build: (values: Record<string, string>) => MutationInput;
  onClose: () => void;
  extra?: ReactNode;
  skipUnchanged?: boolean;
}) {
  const mutation = useSaveCommission(),
    [error, setError] = useState('');
  const form = useAppForm({
    defaultValues: Object.fromEntries(
      fields.map((field) => [field.key, field.initial ?? ''])
    ) as Record<string, string>,
    onSubmit: async ({ value }) => {
      setError('');
      if (skipUnchanged && fields.every((field) => (field.initial ?? '') === value[field.key])) {
        onClose();
        return;
      }
      try {
        if (await mutation.save(build(value))) onClose();
      } catch (e) {
        setError(
          e instanceof z.ZodError
            ? (e.issues[0]?.message ?? 'Invalid form values')
            : e instanceof Error
              ? e.message
              : 'Invalid form values'
        );
      }
    }
  });
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
    >
      <DialogContent className='max-h-[90dvh] overflow-y-auto sm:max-w-3xl'>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Review the configuration before saving.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void form.handleSubmit();
          }}
        >
          <fieldset
            disabled={mutation.isPending}
            className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'
          >
            {fields.map((config) => (
              <div
                key={config.key}
                className={
                  config.required
                    ? "[&_[data-slot=field-label]]:after:ml-1 [&_[data-slot=field-label]]:after:text-destructive [&_[data-slot=field-label]]:after:content-['*']"
                    : undefined
                }
              >
                <form.AppField
                  name={config.key}
                  validators={{
                    onSubmit: ({ value }) =>
                      config.required && !value.trim()
                        ? { message: config.label + ' is required' }
                        : config.kind === 'number' &&
                            (!value.trim() || !Number.isFinite(Number(value)) || Number(value) < 0)
                          ? { message: 'Enter a nonnegative number' }
                          : undefined
                  }}
                  children={(field) =>
                    config.kind === 'choices' ? (
                      <Field data-invalid={field.state.meta.errors.length > 0}>
                        <FieldLabel>{config.label}</FieldLabel>
                        <div
                          className='grid grid-cols-2 gap-1.5'
                          role='group'
                          aria-label={config.label}
                        >
                          {config.options?.map((option) => {
                            const selected = codes(field.state.value);
                            const checked = selected.includes(option.value);
                            return (
                              <label
                                key={option.value}
                                className={cn(
                                  'flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2 py-2 text-xs transition-colors',
                                  checked
                                    ? 'border-primary/25 bg-primary/5'
                                    : 'border-border bg-muted/20'
                                )}
                              >
                                <span>{option.label}</span>
                                <Switch
                                  size='sm'
                                  checked={checked}
                                  disabled={mutation.isPending || config.disabled}
                                  aria-label={option.label}
                                  onCheckedChange={(enabled) =>
                                    field.handleChange(
                                      (enabled
                                        ? [...selected, option.value]
                                        : selected.filter((value) => value !== option.value)
                                      ).join(',')
                                    )
                                  }
                                />
                              </label>
                            );
                          })}
                        </div>
                        {field.state.meta.errors.length > 0 && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    ) : config.kind === 'codes' ? (
                      <Field data-invalid={field.state.meta.errors.length > 0}>
                        <FieldLabel>{config.label}</FieldLabel>
                        <CodePicker
                          value={field.state.value}
                          onChange={field.handleChange}
                          kind={config.lookup}
                          single={config.single}
                          invalid={field.state.meta.errors.length > 0}
                        />
                        {field.state.meta.errors.length > 0 && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </Field>
                    ) : config.kind === 'select' ? (
                      <field.SelectField label={config.label} options={config.options ?? []} />
                    ) : (
                      <field.TextField
                        label={config.label}
                        type={config.kind === 'number' ? 'number' : 'text'}
                        min={config.kind === 'number' ? 0 : undefined}
                        step={config.kind === 'number' ? 'any' : undefined}
                        disabled={config.disabled}
                      />
                    )
                  }
                />
              </div>
            ))}
          </fieldset>
          {error && (
            <p role='alert' className='mt-3 text-xs text-destructive'>
              {error}
            </p>
          )}
          <div className='mt-4 flex flex-wrap items-center justify-between gap-2'>
            <div>{extra}</div>
            <div className='flex gap-2'>
              <Button
                type='button'
                size='sm'
                variant='outline'
                disabled={mutation.isPending}
                onClick={onClose}
              >
                Cancel
              </Button>
              <LoadingButton type='submit' size='sm' loading={mutation.isPending}>
                Save
              </LoadingButton>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
