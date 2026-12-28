'use client';
import { useEffect, useState } from 'react';
import type { TBookingHold } from '../api/booking-hold-types';
export function useHoldClock(
  holds: TBookingHold[] | undefined,
  status: string,
  refresh: () => unknown
) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const deadlines = (holds ?? [])
      .filter((hold) => hold.is_active)
      .map((hold) => Date.parse(hold.hold_until))
      .filter((deadline) => Number.isFinite(deadline) && deadline > now);
    if (!deadlines.length) return;
    const next = Math.min(...deadlines);
    const timer = setTimeout(
      () => {
        setNow(Date.now());
        if (status === 'active' || status === 'expired') void refresh();
      },
      Math.min(Math.max(next - Date.now() + 1, 1), 2_147_483_647)
    );
    return () => clearTimeout(timer);
  }, [holds, now, status, refresh]);
  useEffect(() => {
    const update = () => {
      if (document.visibilityState === 'visible') setNow(Date.now());
    };
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return now;
}
