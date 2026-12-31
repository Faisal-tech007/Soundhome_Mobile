import { Pressable, StyleSheet, View } from 'react-native';

import { useLikeSong } from '@/api/hooks';
import type { Song } from '@/api/types';
import { plural } from '@/lib/format';
import { usePlaySong, useSignedIn } from '@/lib/actions';
import { usePlayer } from '@/player';
import { useColors } from '@/theme';

import { Artwork } from './artwork';
import { Icon } from './icon';
import { IconButton, T } from './ui';

export function LikeSongButton({ song, size = 22 }: { song: Song; size?: number }) {
  const colors = useColors();
  const like = useLikeSong();
  const signedIn = useSignedIn();
  return (
    <IconButton
      icon="heart"
      iconSize={size}
      label={`${song.liked ? 'Unlike' : 'Like'} ${song.title}`}
      filled={song.liked}
      color={song.liked ? colors.accent : colors.muted}
      onPress={signedIn(() => like.mutate({ id: song.id, liked: !song.liked }))}
    />
  );
}

/** One song. Pressing it plays the list it is in, starting here. */
export function SongRow({ song, list }: { song: Song; list: Song[] }) {
  const colors = useColors();
  const playSong = usePlaySong();
  const isCurrent = usePlayer((s) => s.song?.id === song.id && !s.ad);
  const playing = usePlayer((s) => s.playing) && isCurrent;
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          song.locked ? `${song.title} by ${song.artist.name}, for subscribers first` : `${playing ? 'Pause' : 'Play'} ${song.title} by ${song.artist.name}`
        }
        onPress={() => playSong(list, song)}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
        <Artwork url={song.coverUrl} width={52} height={52} radius={8} />
        <View style={styles.words}>
          <T kind="strong" numberOfLines={1} color={isCurrent ? colors.accent : colors.text}>
            {song.title}
          </T>
          <T kind="small" color={colors.muted} numberOfLines={1}>
            {song.artist.name}, {plural(song.plays, 'play')}
          </T>
        </View>
        {song.locked && <Icon name="lock" color={colors.muted} size={20} />}
        {playing && <Icon name="pause" color={colors.accent} size={20} />}
      </Pressable>
      <LikeSongButton song={song} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 64 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  words: { flex: 1, gap: 2 },
  pressed: { opacity: 0.6 },
});
