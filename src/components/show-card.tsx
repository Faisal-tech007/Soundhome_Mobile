import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Show, ShowRef } from '@/api/types';
import { naira, showTime } from '@/lib/format';
import { useColors } from '@/theme';

import { Artwork } from './artwork';
import { T } from './ui';

export function ShowCard({ show }: { show: ShowRef | Show }) {
  const colors = useColors();
  return (
    <Link href={{ pathname: '/show/[id]', params: { id: show.id } }} asChild>
      <Pressable style={StyleSheet.flatten([styles.card, { backgroundColor: colors.card }])}>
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
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 12, padding: 10 },
  words: { flex: 1, gap: 3 },
});
