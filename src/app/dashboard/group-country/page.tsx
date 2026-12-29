import type { Metadata } from 'next';
import { GroupCountryList } from '@/features/group-country/components/group-country-list';

export const metadata: Metadata = {
  title: 'Group Countries'
};

export default function Page() {
  return <GroupCountryList />;
}