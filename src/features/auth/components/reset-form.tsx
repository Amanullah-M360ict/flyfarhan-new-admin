'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/forms/password-input';
import { Label } from '@/components/ui/label';
import { LoadingButton } from '@/components/ui/loading-button';
import { requestReset, verifyReset, resetPassword } from '@/features/auth/actions';
import { useTurnstile } from './use-turnstile';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';

export default function ResetForm() {
  const [step, setStep] = useState<'email' | 'otp' | 'password'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { challenge, canSubmit, beginSubmission } = useTurnstile('password-reset-' + step);
  const router = useRouter();
  return (
    <form
      className='w-full max-w-sm space-y-4'
      onSubmit={async (event) => {
        event.preventDefault();
        const submission = step === 'password' ? beginSubmission() : undefined;
        if (step === 'password' && !submission) return;
        setLoading(true);
        try {
          if (step === 'email') {
            const result = await requestReset(email);
            if (!result.success) {
              toast.error(result.message || 'Unable to send code');
              return;
            }
            setStep('otp');
            toast.success('Check your email for the verification code');
          } else if (step === 'otp') {
            const result = await verifyReset(email, otp);
            if (!result.success || !result.token) {
              toast.error(result.message || 'Verification failed');
              return;
            }
            setToken(result.token);
            setStep('password');
          } else {
            const result = await resetPassword(email, token, password, submission?.captchaToken);
            if (!result.success) {
              toast.error(result.message || 'Unable to reset password');
              return;
            }
            toast.success('Password reset successfully');
            router.replace('/auth/sign-in');
          }
        } catch {
          toast.error('Unable to complete request. Please retry.');
        } finally {
          submission?.finish();
          setLoading(false);
        }
      }}
    >
      <h1 className='text-2xl font-semibold'>Reset password</h1>
      {step === 'email' && (
        <>
          <Label htmlFor='reset-email'>Email</Label>
          <Input
            id='reset-email'
            type='email'
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
        </>
      )}
      {step === 'otp' && (
        <>
          <Label htmlFor='reset-otp'>Verification code</Label>
          <Input
            id='reset-otp'
            required
            inputMode='numeric'
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            disabled={loading}
          />
        </>
      )}
      {step === 'password' && (
        <>
          <Label htmlFor='reset-password'>New password</Label>
          <PasswordInput
            id='reset-password'
            type='password'
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
          {challenge}
        </>
      )}
      <LoadingButton
        className='w-full'
        type='submit'
        loading={loading}
        disabled={step === 'password' && !canSubmit}
      >
        {step === 'email' ? 'Send code' : step === 'otp' ? 'Verify code' : 'Reset password'}
      </LoadingButton>
      <Link href='/auth/sign-in' className='text-muted-foreground text-sm underline'>
        Back to sign in
      </Link>
    </form>
  );
}
