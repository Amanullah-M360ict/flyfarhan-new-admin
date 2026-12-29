import { useAdmin } from '@/features/auth/hooks/use-admin';
export function useCommissionAccess() {
  const { profile, profileQuery, status } = useAdmin();
  const permission = profile?.permissions.permissions.find(
    (p) => p.permission_name === 'Configuration - Commission Set'
  );
  return {
    canRead: permission?.read === 1,
    canWrite: permission?.write === 1,
    loading: status === 'loading' || profileQuery.isPending,
    profileQuery
  };
}
