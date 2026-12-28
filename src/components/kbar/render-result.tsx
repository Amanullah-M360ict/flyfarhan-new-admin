import { KBarResults, useMatches } from 'kbar';
import { useCallback } from 'react';
import type { ComponentProps } from 'react';
import ResultItem from './result-item';

function renderResult(
  rootActionId: string,
  { item, active }: Parameters<NonNullable<ComponentProps<typeof KBarResults>['onRender']>>[0]
) {
  return typeof item === 'string' ? (
    <div className='text-muted-foreground px-4 pt-3 pb-1 text-xs font-medium tracking-wider uppercase'>
      {item}
    </div>
  ) : (
    <ResultItem action={item} active={active} currentRootActionId={rootActionId} />
  );
}

export default function RenderResults() {
  const { results, rootActionId } = useMatches();

  const onRender = useCallback(
    (props: Parameters<typeof renderResult>[1]) => renderResult(rootActionId ?? '', props),
    [rootActionId]
  );
  if (!results.length) {
    return (
      <div className='text-muted-foreground flex h-full items-center justify-center px-4 text-center text-sm'>
        No results found.
      </div>
    );
  }

  return <KBarResults items={results} onRender={onRender} />;
}
