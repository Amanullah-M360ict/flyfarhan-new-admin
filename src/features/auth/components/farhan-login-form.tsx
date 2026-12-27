'use client';

import { LoadingButton } from '@/components/ui/loading-button';
import { FieldGroup } from '@/components/ui/field';
import { useAppForm } from '@/lib/form';
import { authenticate } from '@/lib/auth/actions';
import { useState } from 'react';
import { toast } from 'sonner';
import * as z from 'zod';
import { useTurnstile } from './use-turnstile';

interface FarhanLoginFormProps {
  onAuthenticated: () => void;
  onTwoFactorRequired: (email: string) => void;
}

const schema = z.object({
  email: z.email(),
  password: z.string().min(1, 'Enter your password')
});

export default function FarhanLoginForm({
  onAuthenticated,
  onTwoFactorRequired
}: FarhanLoginFormProps) {
  const [loading, setLoading] = useState(false);
  const { challenge, canSubmit, beginSubmission } = useTurnstile('login');
  const form = useAppForm({
    defaultValues: { email: '', password: '' },
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      const submission = beginSubmission();
      if (!submission) return;
      setLoading(true);
      try {
        const result = await authenticate({ ...value, captchaToken: submission.captchaToken });
        if (result.twoFaRequired) onTwoFactorRequired(result.email);
        else if (result.success) onAuthenticated();
        else toast.error(result.message);
      } catch {
        toast.error('Unable to sign in. Please try again.');
      } finally {
        submission.finish();
        setLoading(false);
      }
    }
  });

  return (
    <form
      className='w-full space-y-4'
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <div className='space-y-1 text-center'>
        <h1 className='text-2xl font-semibold'>Admin sign in</h1>
        <p className='text-muted-foreground text-sm'>Enter your Farhan admin credentials</p>
      </div>
      <FieldGroup>
        <form.AppField
          name='email'
          children={(field) => (
            <field.TextField
              label='Email'
              type='email'
              placeholder='Enter your email'
              disabled={loading}
            />
          )}
        />
        <form.AppField
          name='password'
          children={(field) => (
            <field.TextField
              label='Password'
              type='password'
              placeholder='Enter your password'
              disabled={loading}
            />
          )}
        />
      </FieldGroup>
      {challenge}
      <LoadingButton loading={loading} disabled={!canSubmit} className='w-full' type='submit'>
        Sign in
      </LoadingButton>
    </form>
  );
}
