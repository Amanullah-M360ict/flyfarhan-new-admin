'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAppForm } from '@/lib/form';
import { FieldGroup, FieldSeparator } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';
import { handleSessionExpired } from '@/lib/auth/browser-session';
import { saveOtpSettings } from '../actions';
import { otpSettingsQuery } from '../api/queries';
import { otpSettingsSchema, type OtpSettings } from '../api/types';
import { SettingsSection } from './settings-section';
import { SettingsFormActions } from './settings-form-actions';

export function OtpSettingsPanel({ email }: { email: string }) {
  const query = useQuery(otpSettingsQuery(email));
  return (
    <SettingsSection
      title='OTP settings'
      description='Configure email verification for login and ticket issuance.'
    >
      {query.isPending ? (
        <div role='status' className='flex items-center gap-2 py-6'>
          <Spinner />
          Loading OTP settings...
        </div>
      ) : query.isError || !query.data ? (
        <div className='space-y-2' role='alert'>
          <p className='text-muted-foreground text-sm'>Unable to load OTP settings.</p>
          <Button variant='outline' size='sm' onClick={() => void query.refetch()}>
            Retry
          </Button>
        </div>
      ) : (
        <OtpForm key={email} email={email} settings={query.data} />
      )}
    </SettingsSection>
  );
}

function OtpForm({ email, settings }: { email: string; settings: OtpSettings }) {
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      otp_for_ticket_issue: settings.otp_for_ticket_issue,
      otp_for_login: settings.otp_for_login
    },
    validators: { onSubmit: otpSettingsSchema },
    onSubmit: async ({ value, formApi }) => {
      try {
        const result = await saveOtpSettings(value);
        if (handleSessionExpired(result)) return;
        if (!result.success) {
          toast.error(result.message || 'Unable to update OTP settings');
          return;
        }
        const key = otpSettingsQuery(email).queryKey;
        await queryClient.cancelQueries({ queryKey: key, exact: true });
        if (result.data) queryClient.setQueryData<OtpSettings>(key, result.data);
        else {
          queryClient.setQueryData<OtpSettings>(key, (current) =>
            current ? { ...current, ...value } : current
          );
          await queryClient.invalidateQueries({ queryKey: key, exact: true });
        }
        const saved = queryClient.getQueryData<OtpSettings>(key);
        formApi.reset({
          otp_for_ticket_issue: saved?.otp_for_ticket_issue ?? value.otp_for_ticket_issue,
          otp_for_login: saved?.otp_for_login ?? value.otp_for_login
        });
        toast.success(result.message || 'OTP settings updated');
      } catch {
        toast.error('Unable to update OTP settings');
      }
    }
  });
  const updated = settings.updated_at ? new Date(settings.updated_at) : null;
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <FieldGroup>
        <form.AppField
          name='otp_for_ticket_issue'
          children={(field) => (
            <field.SwitchField
              label='OTP for ticket issuance'
              description='Require OTP verification when issuing tickets.'
            />
          )}
        />
        <FieldSeparator />
        <form.AppField
          name='otp_for_login'
          children={(field) => (
            <field.SwitchField
              label='OTP for login'
              description='Require OTP verification when signing in.'
            />
          )}
        />
        {updated && !Number.isNaN(updated.getTime()) && (
          <p className='text-muted-foreground text-xs'>
            Last updated{settings.updated_by ? ' by ' + settings.updated_by : ''} on{' '}
            {updated.toLocaleString()}.
          </p>
        )}
        <form.AppForm>
          <SettingsFormActions label='Save changes' />
        </form.AppForm>
      </FieldGroup>
    </form>
  );
}
