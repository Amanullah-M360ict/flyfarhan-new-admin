import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { ApiRulesPage } from '@/features/commission-set/components/api-rules-page';
export const metadata = { title: 'Commission rules' };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const value = (await params).id,
    id = Number(value);
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(id)) notFound();
  return (
    <Suspense
      fallback={
        <p role='status' className='p-4 text-xs'>
          Loading commission rules...
        </p>
      }
    >
      <ApiRulesPage id={id} />
    </Suspense>
  );
}
