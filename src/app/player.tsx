import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSongs } from '@/api/hooks';
import { Artwork } from '@/components/artwork';
import { SeekBar } from '@/components/seek-bar';
import { LikeSongButton } from '@/components/song-row';
import { IconButton, T } from '@/components/ui';
import { player, usePlayer } from '@/player';
import { useColors, gutter } from '@/theme';

const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

export default function PlayerScreen() {
  const colors = useColors();
  const { top, bottom } = useSafeAreaInsets();
  const current = usePlayer((s) => s.song);
  const playing = usePlayer((s) => s.playing);
  const failed = usePlayer((s) => s.failed);
  // The player keeps the song as it was when it started, so take the like from the fresh list.
  const songs = useSongs(current?.artist.id);
  // Closing the player, from here or from an ad on top, also closes this screen.
  const closed = !current;
  useEffect(() => {
    if (closed) leave();
  }, [closed]);
  if (!current) return null;
  const song = songs.data?.items.find((s) => s.id === current.id) ?? current;

  return (
    <View style={[styles.screen, { backgroundColor: colors.deep }]}>
      <View style={styles.cover}>
        <Artwork url={song.coverUrl} width="100%" height="100%" />
        <View style={[styles.corner, { top: top + 12, left: 12 }]}>
          <IconButton icon="down" label="Make player small" fill={colors.deep} onPress={leave} />
        </View>
        <View style={[styles.corner, { top: top + 12, right: 12 }]}>
          <IconButton icon="close" label="Close player" fill={colors.deep} onPress={() => player.close()} />
        </View>
      </View>
      <View style={[styles.panel, { paddingBottom: bottom + 24 }]}>
        <View style={styles.names}>
          <View style={styles.fill}>
            <T kind="title">{song.title}</T>
            <Pressable
              accessibilityRole="link"
              onPress={() => router.replace({ pathname: '/artist/[id]', params: { id: song.artist.id } })}
              style={styles.artist}>
              <T style={styles.artistName}>{song.artist.name}</T>
            </Pressable>
          </View>
          <LikeSongButton song={song} size={28} />
        </View>
        {failed && <T color={colors.accent}>This song could not play. Press play to try again.</T>}
        <SeekBar />
        <View style={styles.controls}>
          <IconButton icon="previous" label="Previous song" size={52} iconSize={30} onPress={() => player.previous()} />
          <IconButton
            icon={playing ? 'pause' : 'play'}
            label={playing ? 'Pause' : 'Play'}
            size={76}
            iconSize={34}
            color={colors.onAccent}
            fill={colors.accent}
            onPress={() => player.toggle()}
          />
          <IconButton icon="next" label="Next song" size={52} iconSize={30} onPress={() => player.next()} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  screen: { flex: 1 },
  cover: { flex: 1, minHeight: 200 },
  corner: { position: 'absolute' },
  panel: { gap: 16, paddingHorizontal: gutter, paddingTop: 20 },
  names: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  artist: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  artistName: { fontSize: 17, textDecorationLine: 'underline' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 28 },
});
