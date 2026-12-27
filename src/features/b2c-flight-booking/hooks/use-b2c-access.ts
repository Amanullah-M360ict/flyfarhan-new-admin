'use client';
import { useAdmin } from '@/features/auth/hooks/use-admin';
export function useB2cAccess() {
  const admin = useAdmin();
  const permission = admin.profile?.permissions.permissions.find(
    (p) => p.permission_name === 'B2C - Flight Booking'
  );
  return { ...admin, canRead: permission?.read === 1, canWrite: permission?.write === 1 };
}
