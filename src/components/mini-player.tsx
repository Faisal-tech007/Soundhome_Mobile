import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { player, usePlayer } from '@/player';
import { useColors } from '@/theme';

import { Artwork } from './artwork';
import { Button, IconButton, T } from './ui';

/** The small bar at the bottom while a song is open. The X stops the song and closes it. */
export function MiniPlayer({ bottomSpace = 0 }: { bottomSpace?: number }) {
  const colors = useColors();
  const song = usePlayer((s) => s.song);
  const ad = usePlayer((s) => s.ad);
  const failed = usePlayer((s) => s.failed);
  const playing = usePlayer((s) => s.playing);
  if (!song) return null;
  return (
    <View style={{ paddingBottom: bottomSpace, backgroundColor: colors.deep }}>
      <Progress />
      {ad ? (
        <AdBar songTitle={song.title} />
      ) : (
        <View style={styles.bar}>
          <Pressable accessibilityRole="button" accessibilityLabel="Open player" onPress={() => router.push('/player')} style={styles.song}>
            <Artwork url={song.coverUrl} width={44} height={44} radius={6} />
            <View style={styles.words}>
              <T kind="strong" numberOfLines={1}>
                {song.title}
              </T>
              <T kind="small" color={failed ? colors.accent : colors.muted} numberOfLines={1}>
                {failed ? 'Could not play. Press play to retry.' : song.artist.name}
              </T>
            </View>
          </Pressable>
          <IconButton icon={playing ? 'pause' : 'play'} label={playing ? 'Pause' : 'Play'} onPress={() => player.toggle()} />
          <IconButton icon="next" label="Next song" onPress={() => player.next()} />
          <IconButton icon="close" label="Close player" onPress={() => player.close()} />
        </View>
      )}
    </View>
  );
}

/** Seen when someone opened a show from the ad while it still plays. */
function AdBar({ songTitle }: { songTitle: string }) {
  const left = usePlayer((s) => Math.max(0, Math.ceil(s.duration - s.position)));
  return (
    <View style={[styles.bar, styles.ad]}>
      <T kind="label" style={styles.words} numberOfLines={1}>
        Ad. {songTitle} plays in {left}
      </T>
      <Button pill look="outline" label="Go ad-free" onPress={() => router.push({ pathname: '/checkout', params: { kind: 'premium' } })} />
      <IconButton icon="close" label="Stop listening" onPress={() => player.close()} />
    </View>
  );
}

function Progress() {
  const colors = useColors();
  const percent = usePlayer((s) => (s.duration > 0 ? Math.round((s.position / s.duration) * 1000) / 10 : 0));
  return <View style={{ height: 3, backgroundColor: colors.accent, width: `${percent}%` }} />;
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingLeft: 12, paddingRight: 6 },
  ad: { gap: 8 },
  song: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  words: { flex: 1 },
});
