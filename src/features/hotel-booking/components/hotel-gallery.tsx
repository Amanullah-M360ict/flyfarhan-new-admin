'use client';
import { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { Images } from '../api/types';
import { hotelImage } from '../utils';
export function HotelGallery({ images, name }: { images?: Images; name: string }) {
  const [selected, setSelected] = useState(0);
  const sources = [
    images?.main_image,
    ...(images?.additional_images ?? []).map((image) => image.image_url)
  ].filter((value): value is string => !!value);
  const all = [...new Set(sources)];
  if (!all.length) return null;
  return (
    <section className='space-y-2 rounded-lg border bg-card p-2'>
      <div className='relative h-48 overflow-hidden rounded-md sm:h-56'>
        <Image
          src={hotelImage(all[selected] ?? all[0])}
          alt={name}
          fill
          unoptimized
          sizes='(max-width:768px) 100vw, 800px'
          className='object-cover'
        />
      </div>
      {all.length > 1 && (
        <div className='flex gap-1.5 overflow-x-auto'>
          {all.map((image, index) => (
            <button
              key={image}
              type='button'
              aria-label={'View hotel image ' + (index + 1)}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
              className={cn(
                'relative h-12 w-20 shrink-0 overflow-hidden rounded-md border-2',
                selected === index ? 'border-primary' : 'border-transparent'
              )}
            >
              <Image
                src={hotelImage(image)}
                alt={name + ' photo ' + (index + 1)}
                fill
                unoptimized
                sizes='80px'
                className='object-cover'
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
