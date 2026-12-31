import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';

import type { AudioOutput } from './engine';

/** Plays sound with expo-audio, and keeps it going when the phone is locked. */
export function createAudioOutput(): AudioOutput {
  const player = createAudioPlayer(null, { updateInterval: 500 });
  setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch((error) =>
    console.warn('Could not set up background sound', error),
  );

  return {
    load(file, { title, artist }) {
      player.replace(file);
      player.setActiveForLockScreen(true, { title, artist, albumTitle: 'SoundHome' });
    },
    play: () => player.play(),
    pause: () => player.pause(),
    seek: (seconds) => void player.seekTo(seconds).catch(() => {}),
    stop() {
      player.pause();
      player.clearLockScreenControls();
    },
    onStatus(listener) {
      player.addListener('playbackStatusUpdate', (s) =>
        listener({
          position: s.currentTime,
          duration: s.duration,
          // Waiting for the network still counts as playing, so the button doesn't flicker.
          playing: s.playing || s.isBuffering,
          finished: s.didJustFinish,
          failed: !!s.error,
        }),
      );
    },
  };
}
