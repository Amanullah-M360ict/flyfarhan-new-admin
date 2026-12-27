'use client';
import type { ReactNode } from 'react';
import { useAppForm } from '@/lib/form';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Icons } from '@/components/icons';
import { LookupSelect } from './lookup';
import { DateFilter } from './filter-controls';
import type { FareFilters } from '../api/types';
export type FareFilterValues = Omit<FareFilters, 'page' | 'limit'>;
export function FareFiltersPanel({
  filters,
  onChange,
  onClear,
  disabled,
  children
}: {
  filters: FareFilterValues;
  onChange: (patch: Partial<FareFilterValues>) => void;
  onClear: () => void;
  disabled: boolean;
  children: ReactNode;
}) {
  const form = useAppForm({
    defaultValues: { ...filters, type: filters.type || 'all' },
    onSubmit: ({ value }) => {
      if (!disabled)
        onChange({
          ...value,
          type: value.type === 'all' ? '' : value.type,
          origin: value.origin.trim().toUpperCase(),
          destination: value.destination.trim().toUpperCase()
        });
    }
  });
  return (
    <div className='rounded-xl border bg-card p-3'>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <fieldset
          disabled={disabled}
          className='grid min-w-0 grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[repeat(6,minmax(0,1fr))_auto]'
        >
          <form.AppField
            name='type'
            children={(field) => (
              <field.SelectField
                label='Flight type'
                options={[
                  { value: 'all', label: 'All types' },
                  { value: 'ONE_WAY', label: 'One way' },
                  { value: 'ROUND_TRIP', label: 'Round trip' },
                  { value: 'MULTI_CITY', label: 'Multi city' }
                ]}
              />
            )}
          />
          <form.AppField
            name='status'
            children={(field) => (
              <field.SelectField
                label='Status'
                options={[
                  { value: 'all', label: 'All statuses' },
                  { value: 'true', label: 'Active' },
                  { value: 'false', label: 'Inactive' }
                ]}
              />
            )}
          />
          {(['origin', 'destination'] as const).map((key) => (
            <form.Field
              key={key}
              name={key}
              children={(field) => (
                <div className='min-w-0 space-y-1.5'>
                  <Label htmlFor={'fare-filter-' + key}>
                    {key === 'origin' ? 'Origin' : 'Destination'}
                  </Label>
                  <LookupSelect
                    id={'fare-filter-' + key}
                    kind='airports'
                    label={key === 'origin' ? 'Any origin' : 'Any destination'}
                    value={field.state.value}
                    compactValue
                    onClear={() => field.handleChange('')}
                    onSelect={(item) => field.handleChange(item.iata_code || '')}
                  />
                </div>
              )}
            />
          ))}
          <form.Subscribe
            selector={(state) => ({
              from: state.values.from_date,
              before: state.values.before_date
            })}
            children={(dates) => (
              <>
                <form.Field
                  name='from_date'
                  children={(field) => (
                    <div className='space-y-1.5'>
                      <Label htmlFor='fare-filter-from'>From date</Label>
                      <DateFilter
                        id='fare-filter-from'
                        label='From date'
                        value={field.state.value}
                        max={dates.before}
                        onChange={field.handleChange}
                      />
                    </div>
                  )}
                />
                <form.Field
                  name='before_date'
                  children={(field) => (
                    <div className='space-y-1.5'>
                      <Label htmlFor='fare-filter-before'>Before date</Label>
                      <DateFilter
                        id='fare-filter-before'
                        label='Before date'
                        value={field.state.value}
                        min={dates.from}
                        onChange={field.handleChange}
                      />
                    </div>
                  )}
                />
              </>
            )}
          />
          <div className='flex items-center justify-end gap-2 sm:col-span-2 lg:col-span-3 xl:col-span-1'>
            <Button
              type='button'
              variant='ghost'
              size='sm'
              disabled={disabled}
              onClick={() => {
                form.reset({
                  type: 'all',
                  status: 'all',
                  origin: '',
                  destination: '',
                  from_date: '',
                  before_date: ''
                });
                onClear();
              }}
            >
              Clear filters
            </Button>
            <Button type='submit' size='sm' disabled={disabled}>
              <Icons.search className='size-3.5' />
              Apply filters
            </Button>
          </div>
        </fieldset>
      </form>
      <div className='mt-3 flex flex-wrap items-center justify-end gap-2 border-t pt-3'>
        {children}
      </div>
    </div>
  );
}
