import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { useArtists, useSearch, useSongs } from '@/api/hooks';
import type { Song } from '@/api/types';
import { ArtistStrip } from '@/components/artist-strip';
import { Artwork } from '@/components/artwork';
import { TabPage } from '@/components/screen';
import { SongRow } from '@/components/song-row';
import { IconButton, Loaded, T } from '@/components/ui';
import { player, usePlayer } from '@/player';
import { colors, fonts, gutter } from '@/theme';

export default function ListenScreen() {
  const [text, setText] = useState('');
  const query = text.trim();
  return (
    <TabPage>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Search songs and artists"
        placeholderTextColor={colors.muted}
        accessibilityLabel="Search songs and artists"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
        style={styles.search}
      />
      {query ? <Results query={query} /> : <Browse />}
    </TabPage>
  );
}

function Browse() {
  const songs = useSongs();
  const artists = useArtists();
  return (
    <Loaded query={songs}>
      {({ items }) => (
        <>
          {items.length > 0 && <Featured song={items[0]} list={items} />}
          <View style={styles.section}>
            <T kind="heading">Artists</T>
            <Loaded query={artists}>{(page) => <ArtistStrip artists={page.items} />}</Loaded>
          </View>
          <Songs songs={items} />
        </>
      )}
    </Loaded>
  );
}

function Featured({ song, list }: { song: Song; list: Song[] }) {
  const playing = usePlayer((s) => s.playing && !s.ad && s.song?.id === song.id);
  return (
    <View style={styles.featured}>
      <Artwork url={song.coverUrl} width="100%" height={270} />
      <View style={styles.featuredBar}>
        <View style={styles.featuredWords}>
          <T kind="title">{song.title}</T>
          <T color={colors.muted}>{song.artist.name}, new this week</T>
        </View>
        <IconButton
          icon={playing ? 'pause' : 'play'}
          label={`${playing ? 'Pause' : 'Play'} ${song.title}`}
          size={60}
          iconSize={28}
          color={colors.onAccent}
          fill={colors.accent}
          onPress={() => player.playFrom(list, song)}
        />
      </View>
    </View>
  );
}

function Results({ query }: { query: string }) {
  const results = useSearch(query);
  return (
    <Loaded query={results}>
      {({ songs, artists }) => (
        <>
          {artists.length > 0 && (
            <View style={styles.section}>
              <T kind="heading">Artists</T>
              <ArtistStrip artists={artists} />
            </View>
          )}
          {songs.length > 0 && <Songs songs={songs} />}
          {songs.length + artists.length === 0 && <T>No songs or artists match that. Try another name.</T>}
        </>
      )}
    </Loaded>
  );
}

function Songs({ songs }: { songs: Song[] }) {
  return (
    <View>
      <T kind="heading" style={styles.songsTitle}>
        Songs
      </T>
      {songs.map((song) => (
        <SongRow key={song.id} song={song} list={songs} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    minHeight: 50, paddingHorizontal: 14, borderWidth: 1.5, borderColor: colors.edge, borderRadius: 12,
    color: colors.text, fontFamily: fonts.body, fontSize: 16,
  },
  section: { gap: 12 },
  songsTitle: { marginBottom: 6 },
  featured: { marginHorizontal: -gutter, marginTop: -6, backgroundColor: colors.deep },
  featuredBar: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: gutter, paddingVertical: 16 },
  featuredWords: { flex: 1, gap: 4 },
});
