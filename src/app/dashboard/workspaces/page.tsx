import { requireAdmin } from '@/lib/auth/guard';
import WorkspacesView from './workspaces-view';

export default async function Page() {
  await requireAdmin();
  return <WorkspacesView />;
}
