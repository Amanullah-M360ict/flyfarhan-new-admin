import { requireAdmin } from '@/lib/auth/guard';
import TeamView from './team-view';

export default async function Page() {
  await requireAdmin();
  return <TeamView />;
}
