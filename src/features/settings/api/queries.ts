import { queryOptions } from '@tanstack/react-query';
import { getAdminSessions, getOtpSettings } from './service';

export const otpSettingsQuery = (email: string) =>
  queryOptions({
    queryKey: ['admin-settings', email, 'otp'],
    queryFn: getOtpSettings,
    staleTime: 60_000,
    retry: false
  });

export const adminSessionsQuery = (email: string) =>
  queryOptions({
    queryKey: ['admin-settings', email, 'sessions'],
    queryFn: getAdminSessions,
    staleTime: 30_000,
    retry: false
  });
