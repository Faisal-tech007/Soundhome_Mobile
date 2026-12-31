import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import type { ArtistRef } from '@/api/types';
import { gutter } from '@/theme';

import { Artwork } from './artwork';
import { T } from './ui';

/** A row of artist photos that scrolls sideways, out to the edges of the page. */
export function ArtistStrip({ artists }: { artists: ArtistRef[] }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strip} contentContainerStyle={styles.content}>
      {artists.map((artist) => (
        <Link key={artist.id} href={{ pathname: '/artist/[id]', params: { id: artist.id } }} asChild>
          <Pressable style={styles.artist}>
            <Artwork url={artist.pictureUrl} width={84} height={84} radius={42} />
            <T kind="small" style={styles.name}>
              {artist.name}
            </T>
          </Pressable>
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  strip: { marginHorizontal: -gutter },
  content: { paddingHorizontal: gutter, gap: 16 },
  artist: { width: 88, alignItems: 'center', gap: 8 },
  name: { textAlign: 'center' },
});
