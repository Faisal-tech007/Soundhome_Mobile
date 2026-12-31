import { StyleSheet, View } from 'react-native';

import { useFollowing, useLikedSongs } from '@/api/hooks';
import { ArtistStrip } from '@/components/artist-strip';
import { TabPage } from '@/components/screen';
import { SongRow } from '@/components/song-row';
import { Loaded, T } from '@/components/ui';
import { colors } from '@/theme';

export default function YouScreen() {
  const following = useFollowing();
  const liked = useLikedSongs();
  return (
    <TabPage>
      <T kind="title">You</T>
      <View style={styles.section}>
        <T kind="heading">Artists you follow</T>
        <Loaded query={following}>
          {({ items }) =>
            items.length ? <ArtistStrip artists={items} /> : <T color={colors.muted}>Follow an artist and they show up here.</T>
          }
        </Loaded>
      </View>
      <View style={styles.section}>
        <T kind="heading">Liked songs</T>
        <Loaded query={liked}>
          {({ items }) =>
            items.length ? (
              <View>
                {items.map((song) => (
                  <SongRow key={song.id} song={song} list={items} />
                ))}
              </View>
            ) : (
              <T color={colors.muted}>Tap the heart on a song to keep it here.</T>
            )
          }
        </Loaded>
      </View>
    </TabPage>
  );
}

const styles = StyleSheet.create({ section: { gap: 10 } });
