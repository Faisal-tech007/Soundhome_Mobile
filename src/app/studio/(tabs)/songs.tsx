import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useMySongs } from '@/api/hooks';
import type { MySong } from '@/api/types';
import { Artwork } from '@/components/artwork';
import { TabPage } from '@/components/screen';
import { Button, Loaded, T } from '@/components/ui';
import { plural, shortDate } from '@/lib/format';
import { useColors } from '@/theme';

function statusText(song: MySong): string {
  if (song.status === 'processing') return 'Getting ready for listeners…';
  if (song.status === 'awaitingAudio') return 'The upload did not finish. Upload it again.';
  if (song.status === 'failed') return song.failure ?? 'This file did not work. Upload it again.';
  const audience = song.subscribersOnlyUntil ? `Subscribers only until ${shortDate(song.subscribersOnlyUntil)}` : 'Out for everyone';
  return `${plural(song.plays, 'play')}. ${audience}`;
}

export default function MySongsScreen() {
  const colors = useColors();
  const songs = useMySongs();
  return (
    <TabPage side="artist">
      <T kind="title">Your songs</T>
      <Button label="Upload a song" onPress={() => router.push('/studio/upload')} />
      <Loaded query={songs}>
        {({ items }) => (
          <View style={styles.list}>
            {items.map((song) => {
              const problem = song.status === 'failed' || song.status === 'awaitingAudio';
              return (
                <View key={song.id} style={styles.song} accessible>
                  <Artwork url={song.coverUrl} width={64} height={64} radius={8} />
                  <View style={styles.words}>
                    <T kind="strong">{song.title}</T>
                    <T kind="small" color={problem ? colors.accent : colors.muted}>
                      {statusText(song)}
                    </T>
                    {song.splits.length > 0 && (
                      <T kind="small">Shared with {song.splits.map((s) => `@${s.handle} ${s.percent}%`).join(', ')}</T>
                    )}
                  </View>
                </View>
              );
            })}
            {items.length === 0 && <T>Your songs show up here once you upload one.</T>}
          </View>
        )}
      </Loaded>
    </TabPage>
  );
}

const styles = StyleSheet.create({
  list: { gap: 16 },
  song: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  words: { flex: 1, gap: 2 },
});
