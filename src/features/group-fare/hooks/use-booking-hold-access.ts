'use client';
import { useAdmin } from '@/features/auth/hooks/use-admin';
export function useBookingHoldAccess() {
  const admin = useAdmin();
  const permission = admin.profile?.permissions.permissions.find(
    (p) => p.permission_name === 'Group Fare - Booking Hold'
  );
  return {
    ...admin,
    loading: admin.status === 'loading' || admin.profileQuery.isPending,
    canRead: permission?.read === 1,
    canWrite: permission?.write === 1
  };
}
