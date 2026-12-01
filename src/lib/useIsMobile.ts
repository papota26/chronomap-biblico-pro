import { useSyncExternalStore } from 'react';

/** Pantallas de teléfono (iPhone en vertical y similares). */
const QUERY = '(max-width: 639px)';

export const isMobileNow = (): boolean => typeof window !== 'undefined' && window.matchMedia(QUERY).matches;

/** Teléfono en cualquier orientación (en horizontal la altura es muy pequeña). */
export const isCompactNow = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(max-width: 639px), (max-height: 500px)').matches;

const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};

export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, isMobileNow, () => false);
}
