'use client';

import React, { useState } from 'react';
import { LoadingButton as Button } from '@/components/ui/loading-button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Mail, Plus, X, Send } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { sendTicket } from '@/features/flight-booking/api/service';

interface TicketSendProps {
  id: number;
  onSuccess?: () => void;
}

const TicketSend = ({ id, onSuccess }: TicketSendProps) => {
  const [recipients, setRecipients] = useState<string[]>([]);
  const [newRecipient, setNewRecipient] = useState('');
  const [options, setOptions] = useState({
    includeFareDetail: true,
    confirmViaSMS: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const addRecipient = () => {
    if (newRecipient && isValidEmail(newRecipient)) {
      if (!recipients.includes(newRecipient)) {
        setRecipients([...recipients, newRecipient]);
        setNewRecipient('');
        toast.success('Email added');
      } else {
        toast.error('Email already added');
      }
    } else {
      toast.error('Please enter a valid email');
    }
  };

  const removeRecipient = (email: string) => {
    setRecipients(recipients.filter((e) => e !== email));
  };

  const handleOptionChange = (option: keyof typeof options) => {
    setOptions((prev) => ({ ...prev, [option]: !prev[option] }));
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const res = await sendTicket(id, {
        recipients: recipients.length ? recipients : undefined,
        options
      });
      if (res.success) {
        toast.success('Ticket sent successfully!');
        onSuccess?.();
        setOpen(false);
      } else {
        toast.error(res.message || 'Failed to send ticket');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error sending ticket');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Trigger Button */}
      <Button
        onClick={() => setOpen(true)}
        className='flex items-center gap-2 rounded border-none p-4 px-3 text-sm capitalize text-[#42C54E] dark:text-primary shadow-none'
        variant={'outline'}
      >
        <Send size={17} />
        Send Ticket
      </Button>

      {/* Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='sm:max-w-lg'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2'>
              <Mail className='h-5 w-5' /> Send Flight Ticket
            </DialogTitle>
            <DialogDescription>Add recipients and choose options before sending.</DialogDescription>
          </DialogHeader>

          <div className='space-y-6'>
            {/* Recipient Input */}
            <div>
              <Label>Email Recipients</Label>
              <div className='mt-2 flex gap-2'>
                <Input
                  type='email'
                  placeholder='Enter email'
                  value={newRecipient}
                  onChange={(e) => setNewRecipient(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addRecipient())}
                />
                <Button type='button' variant='outline' size='icon' onClick={addRecipient}>
                  <Plus className='h-4 w-4' />
                </Button>
              </div>
              <p className='mt-1 text-xs text-muted-foreground'>
                If empty, ticket will be sent to the booking email only.
              </p>

              {/* Recipient List */}
              {recipients.length > 0 && (
                <div className='mt-3 space-y-2'>
                  {recipients.map((email) => (
                    <div
                      key={email}
                      className='flex items-center justify-between rounded-md bg-muted px-3 py-2 text-sm'
                    >
                      {email}
                      <Button
                        variant='ghost'
                        size='icon'
                        className='h-6 w-6'
                        onClick={() => removeRecipient(email)}
                      >
                        <X className='h-3 w-3' />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Options */}
            <div className='space-y-4'>
              <div className='flex items-center justify-between'>
                <div>
                  <Label htmlFor='includeFareDetail'>Include fare details</Label>
                  <p className='text-xs text-muted-foreground'>Show full fare breakdown</p>
                </div>
                <Switch
                  id='includeFareDetail'
                  checked={options.includeFareDetail}
                  onCheckedChange={() => handleOptionChange('includeFareDetail')}
                />
              </div>

              <div className='flex items-center justify-between'>
                <div>
                  <Label htmlFor='confirmViaSMS'>SMS confirmation</Label>
                  <p className='text-xs text-muted-foreground'>Send confirmation via SMS</p>
                </div>
                <Switch
                  id='confirmViaSMS'
                  checked={options.confirmViaSMS}
                  onCheckedChange={() => handleOptionChange('confirmViaSMS')}
                />
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <DialogFooter className='mt-6'>
            <Button variant='outline' onClick={() => setOpen(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isLoading} className='gap-2'>
              {isLoading ? (
                'Sending...'
              ) : (
                <>
                  <Send className='h-4 w-4' /> Send
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TicketSend;
