type VisibilityDocument = Pick<
  Document,
  'visibilityState' | 'addEventListener' | 'removeEventListener'
>;
// Element focus and popup focus are not session-resume events.
export function subscribeSessionResume(document: VisibilityDocument, onResume: () => void) {
  let hidden = document.visibilityState === 'hidden';
  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      hidden = true;
      return;
    }
    if (document.visibilityState === 'visible' && hidden) {
      hidden = false;
      onResume();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);
  return () => document.removeEventListener('visibilitychange', onVisibilityChange);
}
