'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Vendor } from '../api/types';
import { rateFields } from './editor-config';
import { CommissionEditor } from './commission-editor';
import { codes, numeric } from '../utils';
import { createSetSchema } from '../schema';
export function CreateSetDialog({ vendors, onClose }: { vendors: Vendor[]; onClose: () => void }) {
  const [count, setCount] = useState(1);
  return (
    <CommissionEditor
      title='New commission set'
      onClose={onClose}
      fields={[
        { key: 'name', label: 'Set name', required: true },
        ...Array.from({ length: count }, (_, index) =>
          [
            {
              key: 'api_id',
              label: `Rule ${index + 1} - API`,
              kind: 'select' as const,
              required: true,
              options: vendors.map((v) => ({ value: String(v.id), label: v.api }))
            },
            { key: 'airlines', label: 'Airlines', kind: 'codes' as const, required: true },
            ...rateFields
          ].map((field) => ({ ...field, key: index + '_' + field.key }))
        ).flat()
      ]}
      extra={
        <div className='flex gap-2'>
          <Button type='button' size='sm' variant='outline' onClick={() => setCount((v) => v + 1)}>
            Add API / airline rule
          </Button>
          {count > 1 && (
            <Button type='button' size='sm' variant='ghost' onClick={() => setCount((v) => v - 1)}>
              Remove last rule
            </Button>
          )}
        </div>
      }
      build={(values) => ({
        path: '',
        method: 'POST',
        invalidate: [['commission-set', 'sets']],
        body: createSetSchema.parse({
          name: values.name,
          api: Array.from({ length: count }, (_, index) => ({
            api_id: Number(values[index + '_api_id']),
            airlines: codes(values[index + '_airlines'] || ''),
            ...Object.fromEntries(
              rateFields.map((field) => [
                field.key,
                field.kind === 'number'
                  ? numeric(values[index + '_' + field.key] || '')
                  : values[index + '_' + field.key]
              ])
            )
          }))
        })
      })}
    />
  );
}
