'use client';
import { useAdmin } from '@/features/auth/hooks/use-admin';
export function useHotelAccess() {
  const admin = useAdmin();
  const permission = admin.profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2B - Hotel Booking'
  );
  return { ...admin, canRead: permission?.read === 1, canWrite: permission?.write === 1 };
}
