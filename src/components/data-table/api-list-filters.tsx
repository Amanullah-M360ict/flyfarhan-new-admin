'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  DataTableFilters,
  DataTableFilterField,
  DataTableSearchFilter,
  DataTableSelectFilter,
  DataTableDateFilter,
  type FilterOption
} from './api-table-filters';
import type { ApiListState } from './use-api-list-state';
type Base<K extends string> = {
  key: K;
  label: string;
  hidden?: boolean;
  disabled?: boolean;
  className?: string;
  hideLabel?: boolean;
};
export type ApiListFilter<F extends Record<string, string>> = Base<keyof F & string> &
  (
    | {
        type: 'search';
        placeholder?: string;
        minLength?: number;
        debounceMs?: number;
        immediate?: boolean;
      }
    | { type: 'text'; placeholder?: string }
    | { type: 'select' | 'tabs'; options: readonly FilterOption[] }
    | { type: 'date'; min?: string; max?: string }
    | {
        type: 'custom';
        render: (props: { value: string; onChange: (value: string) => void }) => ReactNode;
      }
  );
function Search({
  value,
  onChange,
  label,
  placeholder,
  minLength = 0,
  debounceMs,
  immediate = false
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  minLength?: number;
  debounceMs?: number;
  immediate?: boolean;
}) {
  const [draft, setDraft] = useState({ source: value, value }),
    [error, setError] = useState('');
  const search = draft.source === value ? draft.value : value;
  useEffect(() => {
    if (
      debounceMs === undefined ||
      search === value ||
      (search.trim() && search.trim().length < minLength)
    )
      return;
    const timer = setTimeout(() => onChange(search.trim()), debounceMs);
    return () => clearTimeout(timer);
  }, [debounceMs, search, value, minLength, onChange]);
  return (
    <div className='space-y-1'>
      <DataTableSearchFilter
        label={label}
        value={search}
        onChange={(next) => {
          setDraft({ source: value, value: next });
          setError('');
          if (immediate) onChange(next);
        }}
        placeholder={placeholder}
        onSearch={
          debounceMs !== undefined || immediate
            ? undefined
            : () => {
                const next = search.trim();
                if (next && next.length < minLength) {
                  setError(`Enter at least ${minLength} characters.`);
                  return;
                }
                setError('');
                onChange(next);
              }
        }
      />
      {error && (
        <p role='alert' className='text-xs text-destructive'>
          {error}
        </p>
      )}
    </div>
  );
}
export function ApiListFilters<F extends Record<string, string>>({
  config,
  state,
  actions,
  disabled = false,
  showReset = true,
  applyMode = 'change',
  footerActions,
  validate,
  layout = 'wrap'
}: {
  config: readonly ApiListFilter<F>[];
  state: ApiListState<F>;
  actions?: ReactNode;
  disabled?: boolean;
  showReset?: boolean;
  applyMode?: 'change' | 'submit';
  footerActions?: ReactNode;
  validate?: (filters: F) => string | undefined;
  layout?: 'wrap' | 'single-row' | 'compact';
}) {
  const [validationError, setValidationError] = useState('');
  const source = JSON.stringify(state.filters);
  const [draft, setDraft] = useState({ source, values: state.filters });
  const values = applyMode === 'submit' && draft.source === source ? draft.values : state.filters;
  const reset = () => {
    setDraft({ source, values: state.defaults });
    setValidationError('');
    state.reset();
  };
  const apply = () => {
    const message = validate?.(values);
    setValidationError(message || '');
    if (!message) state.setFilters(values);
  };
  return (
    <div className='space-y-2'>
      <div className={layout === 'single-row' ? 'overflow-x-auto pb-1' : undefined}>
        <DataTableFilters
          className={
            layout === 'single-row'
              ? 'w-max min-w-full flex-nowrap [&>div]:shrink-0'
              : layout === 'compact'
                ? 'grid grid-cols-1 gap-2 p-3 sm:grid-cols-12 [&>div:last-child]:col-span-full [&>div:last-child]:ml-0 [&>div:last-child]:justify-end xl:[&>div:last-child]:col-span-3'
                : undefined
          }
          onReset={showReset ? reset : undefined}
          disabled={disabled}
          actions={
            <>
              {applyMode === 'submit' && (
                <Button type='button' size='sm' disabled={disabled} onClick={apply}>
                  Apply filters
                </Button>
              )}
              {actions}
            </>
          }
        >
          {config
            .filter((item) => !item.hidden)
            .map((item) => {
              const value = values[item.key],
                onChange = (next: string) => {
                  if (disabled || item.disabled) return;
                  if (applyMode === 'submit')
                    setDraft({ source, values: { ...values, [item.key]: next } });
                  else state.setFilter(item.key, next);
                };
              return (
                <div
                  key={item.key}
                  className={
                    item.className ??
                    (item.type === 'search' ? 'w-full sm:w-[220px]' : 'w-full sm:w-36')
                  }
                >
                  {item.type === 'search' ? (
                    <Search
                      value={value}
                      label={item.label}
                      placeholder={item.placeholder}
                      minLength={item.minLength}
                      debounceMs={item.debounceMs}
                      immediate={item.immediate}
                      onChange={onChange}
                    />
                  ) : (
                    <DataTableFilterField
                      label={item.label}
                      className={
                        item.hideLabel ? 'gap-0 [&>label]:sr-only [&>label]:m-0' : undefined
                      }
                    >
                      {item.type === 'text' ? (
                        <Input
                          aria-label={item.label}
                          value={value}
                          placeholder={item.placeholder}
                          disabled={disabled || item.disabled}
                          onChange={(event) => onChange(event.target.value)}
                        />
                      ) : item.type === 'select' ? (
                        <DataTableSelectFilter
                          label={item.label}
                          value={value}
                          options={item.options}
                          onChange={onChange}
                          disabled={disabled || item.disabled}
                        />
                      ) : item.type === 'date' ? (
                        <DataTableDateFilter
                          label={item.label}
                          value={value}
                          onChange={onChange}
                          min={item.min}
                          max={item.max}
                          disabled={disabled || item.disabled}
                        />
                      ) : item.type === 'tabs' ? (
                        <ToggleGroup
                          variant='outline'
                          size='sm'
                          spacing={1}
                          value={[value || '__all__']}
                          onValueChange={(values) => {
                            if (values[0]) onChange(values[0] === '__all__' ? '' : values[0]);
                          }}
                          aria-label={item.label}
                          className={
                            layout === 'single-row'
                              ? 'flex-nowrap justify-start whitespace-nowrap'
                              : 'flex-wrap justify-start'
                          }
                        >
                          {item.options.map((option) => (
                            <ToggleGroupItem
                              className='h-7 rounded-md px-2 text-xs font-normal aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground'
                              key={option.value}
                              value={option.value || '__all__'}
                              disabled={disabled || item.disabled || option.disabled}
                            >
                              {option.label}
                            </ToggleGroupItem>
                          ))}
                        </ToggleGroup>
                      ) : item.type === 'custom' ? (
                        item.render({ value, onChange })
                      ) : null}
                    </DataTableFilterField>
                  )}
                </div>
              );
            })}
        </DataTableFilters>
      </div>
      {validationError && (
        <p role='alert' className='text-xs text-destructive'>
          {validationError}
        </p>
      )}
      {footerActions && (
        <div className='flex flex-wrap justify-end gap-2 rounded-lg border bg-card p-3'>
          {footerActions}
        </div>
      )}
    </div>
  );
}
