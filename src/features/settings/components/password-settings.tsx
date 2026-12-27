'use client';

import { useAppForm } from '@/lib/form';
import { FieldGroup } from '@/components/ui/field';
import { toast } from 'sonner';
import { handleSessionExpired } from '@/lib/auth/browser-session';
import { changePassword } from '../actions';
import { passwordChangeSchema } from '../api/types';
import { finishSettingsSession } from '../utils/finish-session';
import { SettingsSection } from './settings-section';
import { SettingsFormActions } from './settings-form-actions';

export function PasswordSettings() {
  const form = useAppForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    validators: { onSubmit: passwordChangeSchema },
    onSubmit: async ({ value, formApi }) => {
      try {
        const result = await changePassword(value);
        if (handleSessionExpired(result)) return;
        if (!result.success) {
          toast.error(result.message || 'Unable to change password');
          return;
        }
        formApi.reset();
        toast.success(result.message || 'Password changed. Please sign in again.');
        finishSettingsSession();
      } catch {
        toast.error('Unable to complete password change. Please retry.');
      }
    }
  });
  return (
    <SettingsSection
      title='Change password'
      description='Update your password. You will need to sign in again after saving.'
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.AppField
            name='currentPassword'
            children={(field) => (
              <field.TextField
                label='Current password'
                type='password'
                required
                autoComplete='current-password'
              />
            )}
          />
          <form.AppField
            name='newPassword'
            children={(field) => (
              <field.TextField
                label='New password'
                type='password'
                required
                autoComplete='new-password'
                description='Use at least 8 characters.'
              />
            )}
          />
          <form.AppField
            name='confirmPassword'
            children={(field) => (
              <field.TextField
                label='Confirm password'
                type='password'
                required
                autoComplete='new-password'
              />
            )}
          />
          <form.AppForm>
            <SettingsFormActions label='Change password' />
          </form.AppForm>
        </FieldGroup>
      </form>
    </SettingsSection>
  );
}
