import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { useAddComment, useComments, usePost } from '@/api/hooks';
import { Field, Problem } from '@/components/form';
import { PostItem } from '@/components/post-item';
import { SubPage } from '@/components/screen';
import { Button, Loaded, T } from '@/components/ui';
import { useSignedIn } from '@/lib/actions';
import { timeAgo } from '@/lib/format';
import { gutter, useColors } from '@/theme';

export default function CommentsScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = usePost(id);
  const comments = useComments(id);
  const add = useAddComment();
  const [text, setText] = useState('');
  const signedIn = useSignedIn();
  const send = signedIn(() => {
    if (text.trim() && !add.isPending) add.mutate({ postId: id, text: text.trim() }, { onSuccess: () => setText('') });
  });
  return (
    <SubPage>
      <FlatList
        data={comments.data?.items ?? []}
        keyExtractor={(c) => c.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Loaded query={post}>{(p) => <PostItem post={p} inComments />}</Loaded>
            <T kind="heading">Comments</T>
          </View>
        }
        ListEmptyComponent={<Loaded query={comments}>{() => <T color={colors.muted}>No comments yet. Say something first.</T>}</Loaded>}
        renderItem={({ item }) => (
          <View>
            <T kind="strong">
              {item.author.name}
              <T kind="small" color={colors.muted}>{`  ${timeAgo(item.createdAt)}`}</T>
            </T>
            <T>{item.text}</T>
          </View>
        )}
      />
      <View style={styles.failed}>
        <Problem error={add.error} />
      </View>
      <View style={styles.form}>
        <Field
          label="Write a comment"
          hideLabel
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          maxLength={500}
          returnKeyType="send"
          placeholder="Write a comment"
        />
        <Button label="Send" look="light" onPress={send} disabled={!text.trim() || add.isPending} />
      </View>
    </SubPage>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: gutter, paddingBottom: 20, gap: 14 },
  header: { gap: 8 },
  failed: { paddingHorizontal: gutter },
  form: { flexDirection: 'row', gap: 8, paddingHorizontal: gutter, paddingVertical: 10 },
});
