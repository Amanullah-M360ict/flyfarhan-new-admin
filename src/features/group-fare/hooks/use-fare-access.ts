'use client';
import { useAdmin } from '@/features/auth/hooks/use-admin';
export function useFareAccess() {
  const admin = useAdmin();
  const permission = admin.profile?.permissions.permissions.find(
    (p) => p.permission_name === 'Group Fare - View Group Fare'
  );
  const create = admin.profile?.permissions.permissions.find(
    (p) => p.permission_name === 'Group Fare - New Group Fare'
  );
  return {
    ...admin,
    loading: admin.status === 'loading' || admin.profileQuery.isPending,
    canRead: permission?.read === 1,
    canWrite: permission?.write === 1,
    canCreate: create?.write === 1
  };
}
