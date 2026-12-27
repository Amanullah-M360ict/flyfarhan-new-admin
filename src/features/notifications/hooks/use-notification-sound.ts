'use client';

import { useEffect, useRef } from 'react';
import type { Notification } from '../api/types';

export function useNotificationSound(
  email: string,
  newest: Notification | undefined,
  loaded: boolean
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const last = useRef<{ email: string; id?: number } | null>(null);
  const pending = useRef(false);
  const played = useRef(new Set<number>());

  useEffect(() => {
    const audio = new Audio('/notification.mp3');
    audio.preload = 'auto';
    audioRef.current = audio;
    let unlocked = false;
    let unlocking = false;
    const unlock = () => {
      if (unlocking || (unlocked && !pending.current)) return;
      unlocking = true;
      const hasPending = pending.current;
      audio.volume = hasPending ? 1 : 0;
      audio.currentTime = 0;
      void audio
        .play()
        .then(() => {
          unlocked = true;
          if (!hasPending && !pending.current) {
            audio.pause();
            audio.currentTime = 0;
          } else if (!hasPending) audio.currentTime = 0;
          pending.current = false;
        })
        .catch(() => {})
        .finally(() => {
          audio.volume = 1;
          unlocking = false;
        });
    };
    document.addEventListener('click', unlock, true);
    document.addEventListener('keydown', unlock, true);
    return () => {
      document.removeEventListener('click', unlock, true);
      document.removeEventListener('keydown', unlock, true);
      audio.pause();
      audioRef.current = null;
      pending.current = false;
    };
  }, []);

  useEffect(() => {
    if (!email || !loaded) {
      last.current = null;
      played.current.clear();
      pending.current = false;
      return;
    }
    const previous = last.current;
    if (previous?.email !== email) played.current.clear();
    last.current = { email, id: newest?.id };
    if (
      !previous ||
      previous.email !== email ||
      !newest ||
      newest.id === previous.id ||
      newest.read ||
      played.current.has(newest.id)
    )
      return;
    if (played.current.size >= 500) played.current.clear();
    played.current.add(newest.id);
    const audio = audioRef.current;
    if (!audio) return;
    pending.current = true;
    audio.currentTime = 0;
    void audio
      .play()
      .then(() => {
        if (audio.volume > 0) pending.current = false;
      })
      .catch(() => {});
  }, [email, newest, loaded]);
}
