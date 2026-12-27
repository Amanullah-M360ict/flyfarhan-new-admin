'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { getAdminProfile } from '@/features/auth/api/service';
import { logoutAdmin } from '@/features/auth/actions';
import { toast } from 'sonner';
import { isSessionExpired } from '@/lib/auth/session-expiry';
import FarhanLoginForm from './farhan-login-form';
import FarhanOtpForm from './farhan-otp-form';

export default function FarhanAuthFlow() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'credentials' | 'opening' | 'profile-error'>('credentials');
  const onExpired = useCallback(() => setEmail(''), []);

  async function onAuthenticated() {
    setState('opening');
    try {
      await getAdminProfile();
      toast.success('Signed in successfully');
      window.location.replace('/dashboard/overview');
    } catch (error) {
      if (isSessionExpired(error)) return;
      toast.error('Unable to load your profile. Please try again.');
      setState('profile-error');
    }
  }

  async function backToLogin() {
    const result = await logoutAdmin();
    if (result.success) {
      setEmail('');
      setState('credentials');
    } else toast.error(result.message);
  }

  if (state === 'opening')
    return (
      <div className='flex min-h-48 items-center justify-center gap-3' role='status'>
        <Spinner />
        Opening your dashboard...
      </div>
    );
  if (state === 'profile-error')
    return (
      <div className='w-full space-y-4 text-center'>
        <p role='alert'>Unable to load your profile.</p>
        <Button className='w-full' onClick={onAuthenticated}>
          Retry
        </Button>
        <Button className='w-full' variant='outline' onClick={backToLogin}>
          Back to sign in
        </Button>
      </div>
    );

  return email ? (
    <FarhanOtpForm email={email} onAuthenticated={onAuthenticated} onExpired={onExpired} />
  ) : (
    <>
      <FarhanLoginForm onAuthenticated={onAuthenticated} onTwoFactorRequired={setEmail} />
      <Link href='/auth/forgot-password' className='text-muted-foreground text-sm underline'>
        Forgot password?
      </Link>
    </>
  );
}
