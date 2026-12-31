import { Link, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useLikePost, usePricing } from '@/api/hooks';
import type { Post } from '@/api/types';
import { useSignedIn } from '@/lib/actions';
import { naira, plural, shortNumber, timeAgo } from '@/lib/format';
import { useColors } from '@/theme';

import { Artwork } from './artwork';
import { FollowButton } from './follow-button';
import { Icon } from './icon';
import { ShowCard } from './show-card';
import { SongRow } from './song-row';
import { Button, T } from './ui';

export function PostItem({ post, inComments, own }: { post: Post; inComments?: boolean; own?: boolean }) {
  const colors = useColors();
  const like = useLikePost();
  const signedIn = useSignedIn();
  const pricing = usePricing();
  const notes = [timeAgo(post.createdAt), post.audience === 'subscribers' && 'subscribers only', post.promoted && 'promoted'];
  return (
    <View style={[styles.post, { borderTopColor: colors.line }]}>
      <View style={styles.top}>
        <Link href={{ pathname: '/artist/[id]', params: { id: post.artist.id } }} asChild>
          <Pressable style={styles.artist}>
            <Artwork url={post.artist.pictureUrl} width={44} height={44} radius={22} />
            <View style={styles.words}>
              <T kind="strong" numberOfLines={1}>
                {post.artist.name}
              </T>
              <T kind="small" color={colors.muted}>
                {notes.filter(Boolean).join(', ')}
              </T>
            </View>
          </Pressable>
        </Link>
        {!post.following && !own && <FollowButton artist={post.artist} following={false} pill />}
      </View>

      {post.locked ? (
        <View style={[styles.locked, { backgroundColor: colors.card }]}>
          <View style={styles.lockedTitle}>
            <Icon name="lock" color={colors.text} size={22} />
            <T kind="strong">A post for subscribers</T>
          </View>
          <Button
            look="light"
            label={pricing ? `Subscribe for ${naira(pricing.fanSubscriptionMonthlyKobo)} a month` : 'Subscribe'}
            onPress={signedIn(() => router.push({ pathname: '/checkout', params: { kind: 'fanSubscription', artistId: post.artist.id } }))}
          />
        </View>
      ) : (
        <T style={styles.text}>{post.text}</T>
      )}
      {post.song && (
        <View style={[styles.song, { backgroundColor: colors.card }]}>
          <SongRow song={post.song} list={[post.song]} />
        </View>
      )}
      {post.show && <ShowCard show={post.show} />}

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${post.liked ? 'Unlike' : 'Like'} post, ${plural(post.likes, 'like')}`}
          onPress={signedIn(() => like.mutate({ id: post.id, liked: !post.liked }))}
          style={styles.action}>
          <Icon name="heart" size={22} filled={post.liked} color={post.liked ? colors.accent : colors.muted} />
          <T kind="label" color={colors.muted}>
            {shortNumber(post.likes)}
          </T>
        </Pressable>
        {!inComments && !post.locked && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Comments, ${post.comments}`}
            onPress={() => router.push({ pathname: '/comments/[id]', params: { id: post.id } })}
            style={styles.action}>
            <Icon name="comment" size={22} color={colors.muted} />
            <T kind="label" color={colors.muted}>
              {shortNumber(post.comments)}
            </T>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  post: { gap: 12, paddingTop: 18, paddingBottom: 10, borderTopWidth: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  artist: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  words: { flex: 1 },
  text: { fontSize: 17, lineHeight: 25 },
  locked: { gap: 12, borderRadius: 12, padding: 16 },
  lockedTitle: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  song: { borderRadius: 12, paddingVertical: 6, paddingLeft: 10, paddingRight: 4 },
  actions: { flexDirection: 'row', gap: 20, marginLeft: -10 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 10 },
});
