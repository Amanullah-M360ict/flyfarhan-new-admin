import { Suspense } from 'react';
import { SearchHistoryPage } from '@/features/search-history/components/search-history-page';
export const metadata = { title: 'Search History' };
export default function Page() {
  return (
    <Suspense fallback={<p>Loading search history...</p>}>
      <SearchHistoryPage />
    </Suspense>
  );
}
