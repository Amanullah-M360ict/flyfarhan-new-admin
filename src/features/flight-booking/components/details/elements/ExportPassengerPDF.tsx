'use client';

import { useState } from 'react';
import { createPortal } from 'react-dom';
import { usePDF } from 'react-to-pdf';
import Image from 'next/image';
import {
  IconArrowUpRight,
  IconDownload,
  IconFileDescription,
  IconFileOff,
  IconUser
} from '@tabler/icons-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { hostedImage, formatNumber } from '@/features/flight-booking/utils';
import type { Traveler } from '@/features/flight-booking/api';

type Props = { travelerData: Traveler[] };

function passengerName(traveler: Traveler) {
  return (
    [traveler.reference || traveler.title, traveler.first_name, traveler.last_name]
      .filter(Boolean)
      .join(' ') || 'Passenger'
  );
}

function formatDate(value?: string) {
  if (!value) return '—';
  try {
    return format(new Date(value), 'dd MMM yyyy');
  } catch {
    return '—';
  }
}

function passengerFields(traveler: Traveler) {
  return [
    { label: 'Passport number', value: traveler.passport_number || '—' },
    { label: 'Passport expiry', value: formatDate(traveler.passport_expiry_date) },
    { label: 'Date of birth', value: formatDate(traveler.date_of_birth) },
    { label: 'Gender', value: traveler.gender || '—' },
    { label: 'Contact number', value: traveler.contact_number || '—' },
    { label: 'Passenger type', value: traveler.type || '—' },
    { label: 'Nationality', value: traveler.nationality || '—' },
    ...(traveler.fare
      ? [
          { label: 'Base fare', value: formatNumber(traveler.fare.base_fare) + ' BDT' },
          { label: 'Total fare', value: formatNumber(traveler.fare.payable) + ' BDT' }
        ]
      : [])
  ];
}

function DocumentPreview({ label, file }: { label: string; file?: string }) {
  return (
    <div className='min-w-0 overflow-hidden rounded-lg border bg-card'>
      <div className='flex items-center justify-between gap-2 border-b px-3 py-2'>
        <span className='flex min-w-0 items-center gap-2 text-sm font-medium'>
          <IconFileDescription className='text-muted-foreground size-4 shrink-0' />
          {label}
        </span>
        {file ? (
          <Badge variant='secondary'>Available</Badge>
        ) : (
          <Badge variant='outline'>Missing</Badge>
        )}
      </div>
      {file ? (
        <a
          href={hostedImage(file)}
          target='_blank'
          rel='noreferrer'
          aria-label={'Open full ' + label.toLowerCase()}
          className='group relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-muted/30 p-2'
        >
          <Image
            unoptimized
            src={hostedImage(file)}
            alt={label}
            width={800}
            height={600}
            className='h-full w-full object-contain'
          />
          <span className='group-hover:bg-primary group-hover:text-primary-foreground absolute right-2 top-2 flex size-8 items-center justify-center rounded-lg border bg-background shadow-sm transition-colors'>
            <IconArrowUpRight className='size-4' />
          </span>
        </a>
      ) : (
        <div className='text-muted-foreground flex aspect-[4/3] flex-col items-center justify-center gap-2 bg-muted/20 p-4 text-center text-xs'>
          <IconFileOff className='size-8 opacity-60' />
          No document uploaded
        </div>
      )}
    </div>
  );
}

/* Keep the downloaded documents in a readable, theme-independent print layout. */
function PrintDocuments({
  travelers,
  targetRef
}: {
  travelers: Traveler[];
  targetRef: React.Ref<HTMLDivElement>;
}) {
  return createPortal(
    <div
      aria-hidden='true'
      inert
      style={{ position: 'fixed', top: 0, left: -10000, width: 760, pointerEvents: 'none' }}
    >
      <div
        ref={targetRef}
        data-passenger-print
        style={{ background: '#ffffff', color: '#111827', width: '100%', padding: 16 }}
      >
        {travelers.map((traveler) => (
          <div
            key={traveler.id}
            style={{
              border: '1px solid #e5e7eb',
              borderRadius: 8,
              marginBottom: 16,
              overflow: 'hidden',
              pageBreakAfter: 'always'
            }}
          >
            <div style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb', padding: 12 }}>
              <h2 style={{ fontSize: 16, fontWeight: 600 }}>{passengerName(traveler)}</h2>
              <p style={{ color: '#6b7280', fontSize: 12 }}>{traveler.nationality}</p>
            </div>
            <div style={{ padding: 12 }}>
              <dl
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
                  gap: '5px 16px',
                  fontSize: 12,
                  marginBottom: 12
                }}
              >
                {passengerFields(traveler).map(({ label, value }) => (
                  <div
                    key={label}
                    style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
                  >
                    <dt style={{ color: '#6b7280', fontWeight: 500 }}>{label}</dt>
                    <dd style={{ textAlign: 'right' }}>{value}</dd>
                  </div>
                ))}
              </dl>
              <div
                style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 12 }}
              >
                {[
                  { label: 'Passport copy', file: traveler.passport_copy },
                  { label: 'Visa copy', file: traveler.visa_copy }
                ].map(
                  ({ label, file }) =>
                    file && (
                      <div key={label}>
                        <p
                          style={{
                            color: '#374151',
                            fontSize: 12,
                            fontWeight: 500,
                            marginBottom: 4
                          }}
                        >
                          {label}
                        </p>
                        <Image
                          unoptimized
                          loading='eager'
                          src={hostedImage(file)}
                          alt={label}
                          width={320}
                          height={240}
                          style={{
                            maxWidth: '100%',
                            maxHeight: 240,
                            width: 'auto',
                            height: 'auto',
                            objectFit: 'contain'
                          }}
                        />
                      </div>
                    )
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>,
    document.body
  );
}

/* Tailwind 4 can resolve theme colors to OKLCH; the PDF canvas needs RGB colors. */
function normalizePrintColors(clonedDocument: Document) {
  const root = clonedDocument.querySelector<HTMLElement>('[data-passenger-print]');
  const context = clonedDocument.createElement('canvas').getContext('2d');
  const view = clonedDocument.defaultView;
  if (!root || !context || !view) return;
  clonedDocument.documentElement.style.setProperty('background-color', '#ffffff', 'important');
  clonedDocument.body.style.setProperty('background-color', '#ffffff', 'important');
  const properties = [
    'color',
    'background-color',
    'border-top-color',
    'border-right-color',
    'border-bottom-color',
    'border-left-color',
    'outline-color',
    'text-decoration-color'
  ];
  for (const element of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
    const computed = view.getComputedStyle(element);
    for (const property of properties) {
      const value = computed.getPropertyValue(property);
      if (!/\b(?:oklch|oklab|lab|lch|color|color-mix)\(/i.test(value)) continue;
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = value;
      context.fillRect(0, 0, 1, 1);
      const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
      element.style.setProperty(
        property,
        'rgba(' + red + ',' + green + ',' + blue + ',' + alpha / 255 + ')',
        'important'
      );
    }
  }
}

export default function ExportBookedPassengerPDF({ travelerData }: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const travelers = travelerData ?? [];
  const selectedIndex = Math.min(activeIndex, Math.max(0, travelers.length - 1));
  const selected = travelers[selectedIndex];
  const documentCount = travelers.reduce(
    (total, traveler) => total + Number(!!traveler.passport_copy) + Number(!!traveler.visa_copy),
    0
  );
  const { toPDF, targetRef } = usePDF({
    filename: 'traveler_documents.pdf',
    canvas: { useCORS: true, logging: false },
    overrides: { canvas: { onclone: normalizePrintColors, backgroundColor: '#ffffff' } }
  });

  async function handleDownload() {
    if (loading || !travelers.length || !targetRef.current) return;
    setLoading(true);
    try {
      const images = Array.from(targetRef.current.querySelectorAll('img')) as HTMLImageElement[];
      await Promise.all(images.map((image) => image.decode().catch(() => {})));
      await toPDF();
      toast.success('Documents downloaded successfully.');
      setOpen(false);
    } catch {
      toast.error('Error generating PDF. Please retry.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (loading) return;
        if (value) setActiveIndex(0);
        setOpen(value);
      }}
    >
      <DialogTrigger
        render={
          <Button
            className='flex items-center gap-2 rounded border-none p-4 px-3 text-sm capitalize shadow-none'
            variant='outline'
          />
        }
      >
        <IconDownload className='text-[#1D4ED8] dark:text-primary size-4' />
        Passengers Documents
      </DialogTrigger>
      <DialogContent className='flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl'>
        <DialogHeader className='shrink-0 border-b px-5 py-4 pr-12'>
          <DialogTitle className='text-lg font-semibold tracking-tight'>
            Passenger Documents
          </DialogTitle>
          <div className='flex flex-wrap items-center gap-2 text-xs text-muted-foreground'>
            <span>
              {travelers.length} {travelers.length === 1 ? 'passenger' : 'passengers'}
            </span>
            <span aria-hidden='true'>·</span>
            <span>
              {documentCount} {documentCount === 1 ? 'document' : 'documents'} available
            </span>
          </div>
        </DialogHeader>

        {selected ? (
          <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain md:grid md:grid-cols-[14rem_minmax(0,1fr)] md:overflow-hidden'>
            <aside className='border-b bg-muted/20 p-3 md:border-b-0 md:border-r md:overflow-y-auto'>
              <p className='text-muted-foreground px-1 pb-2 text-xs font-medium'>Passengers</p>
              <div className='flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible'>
                {travelers.map((traveler, index) => {
                  const available = Number(!!traveler.passport_copy) + Number(!!traveler.visa_copy);
                  const initials = [traveler.first_name?.[0], traveler.last_name?.[0]]
                    .filter(Boolean)
                    .join('');
                  return (
                    <button
                      type='button'
                      key={traveler.id ?? index}
                      aria-pressed={selectedIndex === index}
                      aria-label={passengerName(traveler) + `, ${available} of 2 documents`}
                      onClick={() => setActiveIndex(index)}
                      className={cn(
                        'flex min-w-40 shrink-0 items-center gap-2.5 rounded-lg border px-2.5 py-2.5 text-left transition-colors md:min-w-0 md:w-full',
                        selectedIndex === index
                          ? 'border-primary/40 bg-primary/10'
                          : 'border-transparent hover:bg-muted/70'
                      )}
                    >
                      <Avatar className='size-9 shrink-0'>
                        <AvatarFallback
                          className={cn(
                            selectedIndex === index && 'bg-primary text-primary-foreground'
                          )}
                        >
                          {initials || <IconUser className='size-4' />}
                        </AvatarFallback>
                      </Avatar>
                      <span className='min-w-0 flex-1'>
                        <span
                          className='block truncate text-sm font-medium'
                          title={passengerName(traveler)}
                        >
                          {passengerName(traveler)}
                        </span>
                        <span className='text-muted-foreground block text-xs'>
                          {available}/2 documents
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>
            <div className='min-w-0 space-y-4 p-4 sm:p-5 md:overflow-y-auto md:overscroll-contain'>
              <div className='flex flex-wrap items-start justify-between gap-2'>
                <div className='min-w-0'>
                  <h3 className='text-lg font-semibold tracking-tight break-words'>
                    {passengerName(selected)}
                  </h3>
                  <p className='text-muted-foreground text-sm'>{selected.nationality || '—'}</p>
                </div>
                <Badge variant='outline'>{selected.type || 'Passenger'}</Badge>
              </div>
              <dl className='grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg border bg-card p-3 sm:grid-cols-3'>
                {passengerFields(selected).map(({ label, value }) => (
                  <div key={label} className='min-w-0'>
                    <dt className='text-xs text-muted-foreground'>{label}</dt>
                    <dd
                      className={cn(
                        'mt-0.5 text-sm font-medium break-words',
                        label === 'Total fare' && 'text-primary tabular-nums'
                      )}
                    >
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
                <DocumentPreview label='Passport copy' file={selected.passport_copy} />
                <DocumentPreview label='Visa copy' file={selected.visa_copy} />
              </div>
            </div>
          </div>
        ) : (
          <div className='text-muted-foreground flex flex-col items-center gap-2 px-5 py-14 text-sm'>
            <IconUser className='size-8' /> No passengers available.
          </div>
        )}

        <div className='bg-popover flex shrink-0 flex-wrap items-center justify-between gap-3 border-t px-4 py-3'>
          <span className='text-muted-foreground text-xs'>
            PDF includes all {travelers.length}{' '}
            {travelers.length === 1 ? 'passenger' : 'passengers'}
          </span>
          <div className='flex items-center gap-2'>
            <Button variant='outline' disabled={loading} onClick={() => setOpen(false)}>
              Close
            </Button>
            <LoadingButton loading={loading} disabled={!travelers.length} onClick={handleDownload}>
              <IconDownload /> Download PDF
            </LoadingButton>
          </div>
        </div>
      </DialogContent>
      {open && travelers.length > 0 && (
        <PrintDocuments travelers={travelers} targetRef={targetRef} />
      )}
    </Dialog>
  );
}
