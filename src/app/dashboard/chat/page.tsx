import { requireAdmin } from '@/lib/auth/guard';
import ChatViewPage from '@/features/chat/components/chat-view-page';

export const metadata = {
  title: 'Booking support'
};

export default async function Page() {
  await requireAdmin();

  return <ChatViewPage />;
}
