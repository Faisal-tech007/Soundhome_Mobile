import { useSyncExternalStore } from 'react';

import { api } from '@/api';

import { createAudioOutput } from './audio-output';
import { PlayerEngine, type PlayerState } from './engine';

export const player = new PlayerEngine(createAudioOutput(), api, require('@/assets/audio/ad.mp3'));

/** Pick only what a component shows, so lists don't redraw every time the song moves on. */
export function usePlayer<T>(pick: (state: PlayerState) => T): T {
  const read = () => pick(player.getState());
  return useSyncExternalStore(player.subscribe, read, read);
}
