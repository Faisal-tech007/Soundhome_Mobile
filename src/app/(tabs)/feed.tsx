import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';

import { useFeed, useMe } from '@/api/hooks';
import type { FeedScope } from '@/api/types';
import { PostItem } from '@/components/post-item';
import { TopBar } from '@/components/screen';
import { Button, Loaded, T } from '@/components/ui';
import { useColors, gutter } from '@/theme';

export default function FeedScreen() {
  const colors = useColors();
  const [scope, setScope] = useState<FeedScope>('everyone');
  const me = useMe();
  const needsSignIn = scope === 'following' && !me;
  const feed = useFeed(scope, !needsSignIn);
  const choice = (value: FeedScope, label: string) => (
    <Button
      pill
      label={label}
      look={scope === value ? 'light' : 'outline'}
      accessibilityState={{ selected: scope === value }}
      onPress={() => setScope(value)}
    />
  );
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <TopBar />
      <FlatList
        data={needsSignIn ? [] : (feed.data?.pages.flatMap((p) => p.items) ?? [])}
        keyExtractor={(post) => post.id}
        renderItem={({ item }) => <PostItem post={item} />}
        contentContainerStyle={styles.content}
        refreshing={feed.isRefetching}
        onRefresh={() => feed.refetch()}
        onEndReached={() => feed.hasNextPage && !feed.isFetching && feed.fetchNextPage()}
        ListHeaderComponent={
          <View style={styles.header}>
            <T kind="title">Feed</T>
            <View style={styles.choices}>
              {choice('everyone', 'Everyone')}
              {choice('following', 'Following')}
            </View>
          </View>
        }
        ListEmptyComponent={
          needsSignIn ? (
            <View style={styles.header}>
              <T>Sign in to see posts from the artists you follow.</T>
              <Button label="Sign in" onPress={() => router.push('/sign-in')} />
            </View>
          ) : (
            <Loaded query={feed}>{() => <T color={colors.muted}>Follow an artist to see their posts here.</T>}</Loaded>
          )
        }
        ListFooterComponent={feed.isFetchingNextPage ? <ActivityIndicator color={colors.accent} /> : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: gutter, paddingTop: 4, paddingBottom: 28 },
  header: { gap: 14, paddingBottom: 14 },
  choices: { flexDirection: 'row', gap: 8 },
});
