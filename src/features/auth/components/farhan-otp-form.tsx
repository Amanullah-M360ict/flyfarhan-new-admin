'use client';

import { useEffect, useState } from 'react';
import { authenticate } from '@/lib/auth/actions';
import { Input } from '@/components/ui/input';
import { LoadingButton } from '@/components/ui/loading-button';
import { useTurnstile } from './use-turnstile';
import { toast } from 'sonner';

interface FarhanOtpFormProps {
  email: string;
  onAuthenticated: () => void;
  onExpired: () => void;
}

export default function FarhanOtpForm({ email, onAuthenticated, onExpired }: FarhanOtpFormProps) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [remaining, setRemaining] = useState(125);
  const { challenge, canSubmit, beginSubmission } = useTurnstile('login-otp');

  useEffect(() => {
    if (loading) return;
    if (remaining <= 0) {
      onExpired();
      return;
    }
    const timer = setTimeout(() => setRemaining((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining, loading, onExpired]);

  return (
    <form
      className='w-full max-w-sm space-y-4'
      onSubmit={async (event) => {
        event.preventDefault();
        if (!/^\d{6}$/.test(otp) || !email || remaining <= 0) return;
        const submission = beginSubmission();
        if (!submission) return;
        setLoading(true);
        try {
          const result = await authenticate({
            email,
            OTP: otp,
            captchaToken: submission.captchaToken
          });
          if (result.success) onAuthenticated();
          else toast.error(result.message);
        } catch {
          toast.error('Verification failed. Please retry.');
        } finally {
          submission.finish();
          setLoading(false);
        }
      }}
    >
      <h1 className='text-2xl font-semibold'>Verify your email</h1>
      <p className='text-muted-foreground text-sm'>
        Enter the six-digit code sent to {email}. Expires in {Math.floor(remaining / 60)}:
        {String(remaining % 60).padStart(2, '0')}.
      </p>
      <Input
        aria-label='Verification code'
        value={otp}
        onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
        inputMode='numeric'
        autoComplete='one-time-code'
        required
        disabled={loading}
      />
      {challenge}
      <LoadingButton
        loading={loading}
        disabled={!canSubmit || otp.length !== 6}
        className='w-full'
        type='submit'
      >
        Verify code
      </LoadingButton>
    </form>
  );
}
