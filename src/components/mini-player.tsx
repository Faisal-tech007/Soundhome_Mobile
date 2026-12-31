import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { player, usePlayer } from '@/player';
import { colors } from '@/theme';

import { Artwork } from './artwork';
import { IconButton, T } from './ui';

/** The small bar at the bottom while a song is open. The X stops the song and closes it. */
export function MiniPlayer({ bottomSpace = 0 }: { bottomSpace?: number }) {
  const song = usePlayer((s) => s.song);
  const failed = usePlayer((s) => s.failed);
  const playing = usePlayer((s) => s.playing);
  if (!song) return null;
  return (
    <View style={{ paddingBottom: bottomSpace, backgroundColor: colors.deep }}>
      <Progress />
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
    </View>
  );
}

function Progress() {
  const percent = usePlayer((s) => (s.duration > 0 ? Math.round((s.position / s.duration) * 1000) / 10 : 0));
  return <View style={[styles.progress, { width: `${percent}%` }]} />;
}

const styles = StyleSheet.create({
  progress: { height: 3, backgroundColor: colors.accent },
  bar: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingLeft: 12, paddingRight: 6 },
  song: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  words: { flex: 1 },
});
