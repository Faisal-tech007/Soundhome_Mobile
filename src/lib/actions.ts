import { router } from 'expo-router';

import { useMe } from '@/api/hooks';
import type { Song } from '@/api/types';
import { player } from '@/player';

/** Wraps an action that needs an account. Signed-out people get the sign-in screen instead. */
export function useSignedIn() {
  const me = useMe();
  return (action: () => void) => () => {
    if (me) action();
    else router.push('/sign-in');
  };
}

/** Plays a song from a list. A song that is out for subscribers first opens the subscription instead. */
export function usePlaySong() {
  const signedIn = useSignedIn();
  return (list: Song[], song: Song) =>
    signedIn(() => {
      if (song.locked) router.push({ pathname: '/checkout', params: { kind: 'fanSubscription', artistId: song.artist.id } });
      else player.playFrom(list, song);
    })();
}
