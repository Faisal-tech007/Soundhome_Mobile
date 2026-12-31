import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useArtist, useArtistPosts, useSongs } from '@/api/hooks';
import { Artwork } from '@/components/artwork';
import { FollowButton } from '@/components/follow-button';
import { PostItem } from '@/components/post-item';
import { SubPage } from '@/components/screen';
import { SongRow } from '@/components/song-row';
import { Loaded, T } from '@/components/ui';
import { plural } from '@/lib/format';
import { colors, gutter } from '@/theme';

export default function ArtistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const artist = useArtist(id);
  const songs = useSongs(id);
  const posts = useArtistPosts(id);
  return (
    <SubPage>
      <ScrollView contentContainerStyle={styles.content}>
        <Loaded query={artist}>
          {(a) => (
            <View style={styles.about}>
              <View style={styles.picture}>
                <Artwork url={a.pictureUrl} width="100%" height={240} />
              </View>
              <T kind="title">{a.name}</T>
              <T kind="small" color={colors.muted}>
                {a.city}, {plural(a.followers, 'follower')}
              </T>
              <T style={styles.bio}>{a.bio}</T>
              <FollowButton artist={a} following={a.following} />
            </View>
          )}
        </Loaded>
        {!!songs.data?.items.length && (
          <View>
            <T kind="heading" style={styles.title}>
              Songs
            </T>
            {songs.data.items.map((song) => (
              <SongRow key={song.id} song={song} list={songs.data.items} />
            ))}
          </View>
        )}
        {!!posts.data?.items.length && (
          <View>
            <T kind="heading" style={styles.title}>
              Posts
            </T>
            {posts.data.items.map((post) => (
              <PostItem key={post.id} post={post} />
            ))}
          </View>
        )}
      </ScrollView>
    </SubPage>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: gutter, paddingBottom: 28, gap: 26 },
  about: { gap: 6 },
  picture: { marginHorizontal: -gutter, marginBottom: 8 },
  bio: { marginBottom: 10 },
  title: { marginBottom: 8 },
});
