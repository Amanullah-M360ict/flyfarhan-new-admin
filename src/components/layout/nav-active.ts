// Prefer the deepest matching path, then the link whose query state matches.
// A unique query-bearing link can still represent its route's default view.
export function getActiveNavUrl(pathname: string, search: string, urls: readonly string[]) {
  const current = new URLSearchParams(search);
  let best: string | undefined;
  let bestPathLength = -1,
    bestQueryScore = -2;
  for (const url of urls) {
    const target = new URL(url, 'http://navigation.local');
    const path = target.pathname;
    if (url === '#' || !(pathname === path || (path !== '/' && pathname.startsWith(path + '/'))))
      continue;
    const entries = [...target.searchParams];
    const queryScore = entries.every(([key, value]) => current.getAll(key).includes(value))
      ? entries.length
      : -1;
    if (
      path.length > bestPathLength ||
      (path.length === bestPathLength && queryScore > bestQueryScore)
    ) {
      best = url;
      bestPathLength = path.length;
      bestQueryScore = queryScore;
    }
  }
  return best;
}
