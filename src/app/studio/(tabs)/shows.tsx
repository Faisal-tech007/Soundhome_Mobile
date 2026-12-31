import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useMyShows } from '@/api/hooks';
import { Artwork } from '@/components/artwork';
import { TabPage } from '@/components/screen';
import { Button, Loaded, T } from '@/components/ui';
import { naira, showTime } from '@/lib/format';
import { useColors } from '@/theme';

export default function MyShowsScreen() {
  const colors = useColors();
  const shows = useMyShows();
  return (
    <TabPage side="artist">
      <T kind="title">Your shows</T>
      <Button label="Add a show" onPress={() => router.push('/studio/new-show')} />
      <Loaded query={shows}>
        {({ items }) => (
          <View style={styles.list}>
            {items.map((show) => (
              <View key={show.id} style={[styles.show, { backgroundColor: colors.card }]}>
                <Artwork url={show.posterUrl} width="100%" height={150} />
                <View style={styles.words}>
                  <T kind="heading">{show.name}</T>
                  <T color={colors.muted}>
                    {showTime(show.startsAt)}, {show.venue}
                  </T>
                  <View style={[styles.track, { backgroundColor: colors.line }]}>
                    <View style={[styles.sold, { backgroundColor: colors.accent, width: `${(show.sold / show.capacity) * 100}%` }]} />
                  </View>
                  <T kind="label">
                    {show.sold.toLocaleString('en')} of {show.capacity.toLocaleString('en')} tickets sold
                  </T>
                  {show.promotedKobo > 0 && <T color={colors.accent}>Promoted with {naira(show.promotedKobo)}</T>}
                  <Button
                    look="outline"
                    label={show.promotedKobo > 0 ? 'Promote it more' : 'Promote this show'}
                    onPress={() => router.push({ pathname: '/studio/promote/[id]', params: { id: show.id } })}
                  />
                </View>
              </View>
            ))}
            {items.length === 0 && <T>Add a show to start selling tickets.</T>}
          </View>
        )}
      </Loaded>
    </TabPage>
  );
}

const styles = StyleSheet.create({
  list: { gap: 18 },
  show: { borderRadius: 14, overflow: 'hidden' },
  words: { padding: 16, gap: 10 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  sold: { height: 8, borderRadius: 4 },
});
