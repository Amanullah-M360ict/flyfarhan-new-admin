'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/ui/loading-button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useB2cDocumentDownload } from './booking-actions';
export function TicketOptions({ id, onClose }: { id: number; onClose: () => void }) {
  const [kind, setKind] = useState<'gds' | 'agent'>('gds');
  const [fare, setFare] = useState<'with-fare' | 'without-fare'>('with-fare');
  const { loading, download } = useB2cDocumentDownload();
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !loading) onClose();
      }}
    >
      <DialogContent className='sm:max-w-[420px]'>
        <DialogHeader>
          <DialogTitle>Download ticket</DialogTitle>
        </DialogHeader>
        <div className='space-y-3'>
          <div className='space-y-1'>
            <Label>Ticket format</Label>
            <Select
              items={[
                { value: 'gds', label: 'GDS ticket' },
                { value: 'agent', label: 'Customer ticket' }
              ]}
              value={kind}
              onValueChange={(v) => setKind(v === 'agent' ? 'agent' : 'gds')}
            >
              <SelectTrigger aria-label='Ticket format' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='gds'>GDS ticket</SelectItem>
                <SelectItem value='agent'>Customer ticket</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className='space-y-1'>
            <Label>Fare details</Label>
            <Select
              items={[
                { value: 'with-fare', label: 'With fare' },
                { value: 'without-fare', label: 'Without fare' }
              ]}
              value={fare}
              onValueChange={(v) => setFare(v === 'without-fare' ? 'without-fare' : 'with-fare')}
            >
              <SelectTrigger aria-label='Fare details' className='w-full'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='with-fare'>With fare</SelectItem>
                <SelectItem value='without-fare'>Without fare</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className='flex justify-end gap-2'>
          <Button size='sm' variant='outline' disabled={loading} onClick={onClose}>
            Close
          </Button>
          <LoadingButton size='sm' loading={loading} onClick={() => void download(id, kind, fare)}>
            Download PDF
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
