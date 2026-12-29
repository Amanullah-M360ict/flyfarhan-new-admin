'use client';
import { LookupSelect } from '@/features/group-fare/components/lookup';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { codes } from '../utils';
export function CodePicker({
  value,
  onChange,
  kind = 'airlines',
  single = false,
  invalid = false
}: {
  value: string;
  onChange: (v: string) => void;
  kind?: 'airlines' | 'airports';
  single?: boolean;
  invalid?: boolean;
}) {
  const selected = codes(value);
  return (
    <div className='space-y-1'>
      <LookupSelect
        kind={kind}
        label={kind === 'airports' ? 'Select airport' : 'Select airline'}
        value={single ? value : ''}
        invalid={invalid}
        onSelect={(item) => {
          const code = kind === 'airports' ? item.iata_code : item.code;
          if (code) onChange(single ? code : [...new Set([...selected, code])].join(','));
        }}
        onClear={() => onChange('')}
      />
      {!single && selected.length > 0 && (
        <div className='flex flex-wrap gap-1'>
          {selected.map((code) => (
            <Button
              type='button'
              key={code}
              size='xs'
              variant='secondary'
              aria-label={'Remove ' + code}
              onClick={() => onChange(selected.filter((v) => v !== code).join(','))}
            >
              {code}
              <Icons.close className='size-3' aria-hidden='true' />
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
