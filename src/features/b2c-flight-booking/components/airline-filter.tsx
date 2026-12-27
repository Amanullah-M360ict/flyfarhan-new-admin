'use client';
import { Button } from '@/components/ui/button';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
  CommandGroup
} from '@/components/ui/command';
import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';
export function AirlineFilter({
  options,
  value,
  onChange
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const selected = value.split('.').filter(Boolean);
  function toggle(airline: string) {
    onChange(
      (selected.includes(airline)
        ? selected.filter((item) => item !== airline)
        : [...selected, airline]
      ).join('.')
    );
  }
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            size='sm'
            variant='outline'
            className='h-7 gap-2 text-xs'
            aria-label='Filter airlines'
          />
        }
      >
        Airlines
        {selected.length > 0 && (
          <span className='rounded bg-primary/10 px-1 text-primary'>{selected.length}</span>
        )}
        <Icons.chevronDown className='size-3' />
      </PopoverTrigger>
      <PopoverContent className='w-64 p-1' align='start'>
        <Command>
          <CommandInput placeholder='Search airlines...' />
          <CommandList>
            <CommandEmpty>No airlines found.</CommandEmpty>
            <CommandGroup>
              {options.map((airline) => (
                <CommandItem key={airline} value={airline} onSelect={() => toggle(airline)}>
                  <Icons.check
                    className={cn('size-3.5', !selected.includes(airline) && 'opacity-0')}
                  />
                  {airline}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
        {selected.length > 0 && (
          <Button size='xs' variant='ghost' className='mt-1 w-full' onClick={() => onChange('')}>
            Clear airlines
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
