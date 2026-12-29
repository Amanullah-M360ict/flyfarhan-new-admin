type ListBrowser = {
  location: Pick<Location, 'pathname' | 'search' | 'hash'>;
  history: Pick<History, 'replaceState'>;
};
// Next's patched History API updates useSearchParams without an RSC navigation.
// Pass null so Next can attach its own current router state to the new URL.
export function replaceListSearch(browser: ListBrowser, query: string) {
  const next = new URLSearchParams(query).toString();
  if (new URLSearchParams(browser.location.search).toString() === next) return false;
  browser.history.replaceState(
    null,
    '',
    browser.location.pathname + (next ? '?' + next : '') + browser.location.hash
  );
  return true;
}
