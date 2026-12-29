import type { Metadata } from 'next';
import { GroupFlightsList } from '@/features/group-flights/components/group-flights-list';

export const metadata: Metadata = {
  title: 'Group Flights'
};

export default function Page() {
  return <GroupFlightsList />;
}
