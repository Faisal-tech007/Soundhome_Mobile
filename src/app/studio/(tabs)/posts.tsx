import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { api } from '@/api';
import { useArtistPosts, useMe, useMyShows, useMySongs, useSend } from '@/api/hooks';
import { Choice, Field, Problem } from '@/components/form';
import { PostItem } from '@/components/post-item';
import { TabPage } from '@/components/screen';
import { Button, Loaded, T } from '@/components/ui';

export default function MyPostsScreen() {
  const artistId = useMe()?.artist?.id ?? '';
  const posts = useArtistPosts(artistId);
  const remove = useSend((id: string) => api.deletePost(id));
  // The first press asks, the second deletes.
  const [asking, setAsking] = useState('');
  return (
    <TabPage side="artist">
      <T kind="title">Talk to your fans</T>
      <NewPost />
      <Problem error={remove.error} />
      <Loaded query={posts}>
        {({ items }) => (
          <View>
            {items.map((post) => (
              <View key={post.id} style={styles.post}>
                <PostItem post={post} own />
                <Button
                  pill
                  look="outline"
                  label={asking === post.id ? 'Really delete?' : 'Delete'}
                  onPress={() => (asking === post.id ? remove.mutate(post.id) : setAsking(post.id))}
                />
              </View>
            ))}
          </View>
        )}
      </Loaded>
    </TabPage>
  );
}

function NewPost() {
  const songs = useMySongs().data?.items.filter((s) => s.status === 'ready') ?? [];
  const shows = useMyShows().data?.items ?? [];
  const [text, setText] = useState('');
  const [audience, setAudience] = useState<'everyone' | 'subscribers'>('everyone');
  const [extra, setExtra] = useState('');
  const send = useSend(() => {
    const [kind, id] = [extra.slice(0, 4), extra.slice(5)];
    return api.createPost({ text: text.trim(), audience, songId: kind === 'song' ? id : undefined, showId: kind === 'show' ? id : undefined });
  });
  const extras = [
    { value: '', label: 'Nothing' },
    ...songs.slice(0, 3).map((s) => ({ value: `song:${s.id}`, label: s.title })),
    ...shows.slice(0, 3).map((s) => ({ value: `show:${s.id}`, label: s.name })),
  ];
  return (
    <View style={styles.form}>
      <Field label="New post" value={text} onChangeText={setText} multiline maxLength={1000} placeholder="What’s happening?" />
      <T kind="label">Who can read it</T>
      <Choice
        label="Who can read it"
        value={audience}
        onChange={setAudience}
        options={[
          { value: 'everyone', label: 'Everyone' },
          { value: 'subscribers', label: 'Subscribers' },
        ]}
      />
      {extras.length > 1 && (
        <>
          <T kind="label">Add a song or show</T>
          <Choice label="Add a song or show" value={extra} onChange={setExtra} options={extras} />
        </>
      )}
      <Problem error={send.error} />
      <Button
        label="Post"
        disabled={!text.trim() || send.isPending}
        onPress={() =>
          send.mutate(undefined, {
            onSuccess: () => {
              setText('');
              setExtra('');
            },
          })
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: 12 },
  post: { alignItems: 'stretch', paddingBottom: 18 },
});
