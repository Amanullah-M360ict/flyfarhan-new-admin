import { apiClient } from '@/lib/api-client';
import type { AdminProfile } from './types';

export async function getAdminProfile(): Promise<AdminProfile> {
  const result = await apiClient<{ success: boolean; data?: AdminProfile; message?: string }>(
    '/admin-profile',
    { cache: 'no-store' }
  );
  if (!result.success || !result.data) throw new Error(result.message || 'Unable to load profile');
  return result.data;
}
