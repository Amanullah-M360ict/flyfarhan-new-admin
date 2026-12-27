'use client';
import { useAdmin } from '@/features/auth/hooks/use-admin';
export function useAgencyAccess() {
  const admin = useAdmin();
  const permissions = admin.profile?.permissions.permissions;
  const permission = permissions?.find((p) => p.permission_name === 'B2B - Agency');
  return {
    ...admin,
    canRead: permission?.read === 1,
    canWrite: permission?.write === 1,
    canList:
      permissions?.some((p) => p.permission_name === 'B2B - Agency List Module' && p.read === 1) ??
      false,
    isSuperAdmin: admin.profile?.permissions.role_name === 'Super Admin'
  };
}
