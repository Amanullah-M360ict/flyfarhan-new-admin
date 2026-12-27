'use client';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { LoadingButton as Button } from '@/components/ui/loading-button';
import React, { useState } from 'react';
import CancelBooking from './CancelBooking';
import { TB2BFlightBookingDetails } from '@/features/flight-booking/api';
import { ArrowLeft, BookText, Download } from 'lucide-react';
import { useRouter } from 'next/navigation';

import EditFlightBooking from '../update-booking/EditFlightBooking';
import { TFlightAPIList } from '@/features/flight-booking/api/service';
import ExportBookedPassengerPDF from './ExportPassengerPDF';
import RefreshBooking from './RefreshBooking';
import ReloadFareButton from './ReloadFareButton';
import TicketSend from './TicketSend';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

/** Returns true when the booking is eligible for a fare reload per the handoff spec. */
function isFareReloadEligible(data: TB2BFlightBookingDetails): boolean {
  // booking_status must be 'booked', pnr_code must exist
  if (data?.booking_status !== 'booked') return false;
  if (!data.pnr_code) return false;

  // Invoice must be active with no payment/refund and full amount due
  const invoice = data.invoices?.[0];
  if (!invoice) return false;
  if (invoice.status !== 1) return false; // 1 = active
  if (Number(invoice.amount_paid) !== 0) return false;
  if (Number(invoice.amount_refunded) !== 0) return false;
  if (Number(invoice.due) !== Number(invoice.total_amount)) return false;

  return true;
}

type Props = {
  status: string;
  data: TB2BFlightBookingDetails;

  id: string;
  flightAPI: TFlightAPIList[];
  canEdit: boolean;
  canDelete: boolean;
};
const ViewTicketHeader = ({ status, data, id, flightAPI, canEdit, canDelete }: Props) => {
  const router = useRouter();

  const [gdsLoading, setGdsLoading] = useState(false);
  const [agentLoading, setAgentLoading] = useState(false);
  const [downloadOption, setDownloadOption] = useState<'with-fare' | 'without-fare'>('with-fare');
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [downloadType, setDownloadType] = useState<'gds' | 'agent' | null>(null);

  const handleDownload = async (ticketType: 'gds' | 'agent') => {
    setDownloadType(ticketType);
    setIsDownloadModalOpen(true);
  };

  const confirmDownload = async () => {
    if (!downloadType) return;

    try {
      if (downloadType === 'gds') {
        setGdsLoading(true);
      } else {
        setAgentLoading(true);
      }

      const { downloadTicket } = await import('../../../pdf/download');
      await downloadTicket(data, downloadType, downloadOption);
      setIsDownloadModalOpen(false);
      setDownloadType(null);
      toast.success('Ticket downloaded successfully');
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'Failed to download ticket');
    } finally {
      if (downloadType === 'gds') {
        setGdsLoading(false);
      } else {
        setAgentLoading(false);
      }
    }
  };

  const showReloadFare = isFareReloadEligible(data);

  return (
    <div className='mb-4 border-b border-b-[#ddd] dark:border-b-border pb-1'>
      <div className=' flex flex-wrap gap-0'>
        <Button
          className='flex items-center gap-1.5 rounded border-none p-4 px-2 text-sm capitalize shadow-none'
          variant={'outline'}
          onClick={() => router.back()}
        >
          <ArrowLeft size={17} className='text-[#1D4ED8] dark:text-primary' />
          return
        </Button>

        <ExportBookedPassengerPDF travelerData={data?.traveler} />

        <div className='flex items-center gap-2'>
          <Button
            onClick={() => handleDownload('gds')}
            loading={gdsLoading}
            className='flex  items-center gap-2 rounded border-none p-4 px-3 text-sm capitalize shadow-none'
            variant={'outline'}
          >
            <Download size={17} className='text-[#1D4ED8] dark:text-primary' />
            Download Ticket (GDS)
          </Button>

          <Button
            onClick={() => handleDownload('agent')}
            loading={agentLoading}
            className='flex  items-center gap-2 rounded border-none p-4 px-3 text-sm capitalize shadow-none'
            variant={'outline'}
          >
            <Download size={17} className='text-[#1D4ED8] dark:text-primary' />
            Download Ticket (Agent)
          </Button>
        </div>

        {canDelete &&
          status !== 'issued' &&
          status !== 'booking-cancelled' &&
          status !== 'cancelled' && <CancelBooking id={id} />}

        {canEdit && (
          <EditFlightBooking
            key={JSON.stringify([
              data.pnr_code,
              data.airline_pnr,
              data.booking_status,
              data.pricing,
              data.traveler
            ])}
            bookingData={data}
            flightAPI={flightAPI}
          />
        )}
        {canEdit && <RefreshBooking id={Number(id)} />}

        {/* Reload Fare — only shown when booking is eligible */}
        {canEdit && showReloadFare && <ReloadFareButton bookingId={data?.booking_id} />}

        {canEdit && <TicketSend id={data?.booking_id} />}
        {data.invoices?.map((invoice, index) => (
          <Link
            key={invoice.id}
            href={'/dashboard/agency-invoice/' + invoice.id}
            prefetch={false}
            className={buttonVariants({ variant: 'outline' })}
          >
            <BookText size={17} />{' '}
            {index === 0 ? 'View Invoice' : invoice.invoice_number || 'View Invoice'}
          </Link>
        ))}
      </div>
      {/* Download Options Modal */}
      <Dialog open={isDownloadModalOpen} onOpenChange={setIsDownloadModalOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Download Options</DialogTitle>
          </DialogHeader>
          <div className='space-y-4 py-4'>
            <Label>Select download option:</Label>
            <RadioGroup
              value={downloadOption}
              onValueChange={(value: 'with-fare' | 'without-fare') => setDownloadOption(value)}
              className='space-y-2'
            >
              <div className='flex items-center space-x-2'>
                <RadioGroupItem value='with-fare' id='with-fare' />
                <Label htmlFor='with-fare'>Download with fare details</Label>
              </div>
              <div className='flex items-center space-x-2'>
                <RadioGroupItem value='without-fare' id='without-fare' />
                <Label htmlFor='without-fare'>Download without fare details</Label>
              </div>
            </RadioGroup>
          </div>
          <div className='flex justify-end gap-3'>
            <Button
              variant='outline'
              onClick={() => {
                setIsDownloadModalOpen(false);
                setDownloadType(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={confirmDownload} loading={gdsLoading || agentLoading}>
              Download
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ViewTicketHeader;
