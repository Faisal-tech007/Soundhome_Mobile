import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { naira, showTime } from '@/lib/format';
import { player, usePlayer } from '@/player';
import { useColors, gutter } from '@/theme';

import { Artwork } from './artwork';
import { Button, IconButton, T } from './ui';

/**
 * Covers the app while an ad plays. The X stops listening altogether; it does not skip the ad.
 * Opening the show or Premium moves the ad to the small bar, where it keeps playing.
 */
export function AdScreen() {
  const colors = useColors();
  const ad = usePlayer((s) => s.ad);
  const song = usePlayer((s) => s.song);
  const playing = usePlayer((s) => s.playing);
  const left = usePlayer((s) => Math.max(0, Math.ceil(s.duration - s.position)));
  const { top, bottom } = useSafeAreaInsets();
  const [shrunk, setShrunk] = useState('');
  if (!ad || !song || shrunk === ad.id) return null;
  const open = (go: () => void) => () => {
    setShrunk(ad.id);
    go();
  };
  const { show } = ad;
  return (
    <View style={[StyleSheet.absoluteFill, styles.screen, { backgroundColor: colors.accent }, { paddingTop: top }]} accessibilityViewIsModal>
      <View style={styles.top}>
        <T kind="strong" color={colors.onAccent} style={styles.fill} numberOfLines={1}>
          Ad. {song.title} plays in {left}
        </T>
        <IconButton
          icon={playing ? 'pause' : 'play'}
          label={playing ? 'Pause ad' : 'Play ad'}
          color={colors.onAccent}
          onPress={() => player.toggle()}
        />
        <IconButton icon="close" label="Stop listening" color={colors.onAccent} onPress={() => player.close()} />
      </View>
      <View style={styles.fill}>
        {show && <Artwork url={show.posterUrl} width="100%" height="100%" />}
      </View>
      <View style={[styles.words, { paddingBottom: bottom + 24 }]}>
        <T kind="strong" color={colors.onAccent}>
          {show ? show.artist.name : 'SoundHome Premium'}
        </T>
        <T kind="title" color={colors.onAccent} style={styles.name}>
          {show ? show.name : 'Listen without ads'}
        </T>
        {show && (
          <T color={colors.onAccent}>
            {showTime(show.startsAt)}, {show.venue}. Tickets from {naira(show.fromPriceKobo)}.
          </T>
        )}
        {show && <Button look="dark" label="See tickets" onPress={open(() => router.push({ pathname: '/show/[id]', params: { id: show.id } }))} />}
        <Button look="dark" label="Go ad-free" onPress={open(() => router.push({ pathname: '/checkout', params: { kind: 'premium' } }))} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  screen: {},
  top: { flexDirection: 'row', alignItems: 'center', paddingLeft: gutter, paddingRight: 8, minHeight: 56 },
  words: { paddingHorizontal: gutter, paddingTop: 22, gap: 10 },
  name: { fontSize: 36, lineHeight: 40 },
});
