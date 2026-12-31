import { StyleSheet, View } from 'react-native';

import type { ShowRef } from '@/api/types';
import { naira, showTime } from '@/lib/format';
import { colors } from '@/theme';

import { Artwork } from './artwork';
import { T } from './ui';

/** Information only for now. It opens the show once tickets are built. */
export function ShowCard({ show }: { show: ShowRef }) {
  return (
    <View style={styles.card} accessible>
      <Artwork url={show.posterUrl} width={84} height={104} radius={8} />
      <View style={styles.words}>
        <T kind="label" color={colors.accent}>
          {showTime(show.startsAt)}
        </T>
        <T kind="strong">{show.name}</T>
        <T kind="small" color={colors.muted}>
          {show.artist.name}, {show.city}
        </T>
        <T kind="label">From {naira(show.fromPriceKobo)}</T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.card, borderRadius: 12, padding: 10 },
  words: { flex: 1, gap: 3 },
});
