import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useArtist, useArtistPosts, useMe, usePricing, useShows, useSongs } from '@/api/hooks';
import { Artwork } from '@/components/artwork';
import { FollowButton } from '@/components/follow-button';
import { PostItem } from '@/components/post-item';
import { SubPage } from '@/components/screen';
import { ShowCard } from '@/components/show-card';
import { SongRow } from '@/components/song-row';
import { Button, Loaded, T } from '@/components/ui';
import { useSignedIn } from '@/lib/actions';
import { naira, plural } from '@/lib/format';
import { useColors, gutter } from '@/theme';

export default function ArtistScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const artist = useArtist(id);
  const songs = useSongs(id);
  const posts = useArtistPosts(id);
  const shows = useShows(id);
  const pricing = usePricing();
  const isMine = useMe()?.artist?.id === id;
  const signedIn = useSignedIn();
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
              {!isMine && (
                <>
                  <FollowButton artist={a} following={a.following} />
                  {a.subscribed ? (
                    <T kind="label" color={colors.accent} style={styles.subscribed}>
                      You are subscribed
                    </T>
                  ) : (
                    <Button
                      label={pricing ? `Subscribe, ${naira(pricing.fanSubscriptionMonthlyKobo)} a month` : 'Subscribe'}
                      onPress={signedIn(() => router.push({ pathname: '/checkout', params: { kind: 'fanSubscription', artistId: id } }))}
                    />
                  )}
                </>
              )}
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
        {!!shows.data?.items.length && (
          <View style={styles.shows}>
            <T kind="heading">Shows</T>
            {shows.data.items.map((show) => (
              <ShowCard key={show.id} show={show} />
            ))}
          </View>
        )}
        {!!posts.data?.items.length && (
          <View>
            <T kind="heading" style={styles.title}>
              Posts
            </T>
            {posts.data.items.map((post) => (
              <PostItem key={post.id} post={post} own={isMine} />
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
  shows: { gap: 12 },
  subscribed: { textAlign: 'center', paddingVertical: 10 },
  picture: { marginHorizontal: -gutter, marginBottom: 8 },
  bio: { marginBottom: 10 },
  title: { marginBottom: 8 },
});
