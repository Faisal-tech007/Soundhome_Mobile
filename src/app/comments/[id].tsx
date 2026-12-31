import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';

import { useAddComment, useComments, usePost } from '@/api/hooks';
import { PostItem } from '@/components/post-item';
import { SubPage } from '@/components/screen';
import { Button, Loaded, T } from '@/components/ui';
import { timeAgo } from '@/lib/format';
import { colors, fonts, gutter } from '@/theme';

export default function CommentsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = usePost(id);
  const comments = useComments(id);
  const add = useAddComment();
  const [text, setText] = useState('');
  const send = () => {
    if (text.trim() && !add.isPending) add.mutate({ postId: id, text: text.trim() }, { onSuccess: () => setText('') });
  };
  return (
    <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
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
        {add.isError && (
          <T kind="small" color={colors.accent} style={styles.failed} accessibilityLiveRegion="polite">
            Your comment was not sent. Try again.
          </T>
        )}
        <View style={styles.form}>
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={send}
            maxLength={500}
            returnKeyType="send"
            placeholder="Write a comment"
            placeholderTextColor={colors.muted}
            accessibilityLabel="Write a comment"
            style={styles.input}
          />
          <Button label="Send" look="light" onPress={send} disabled={!text.trim() || add.isPending} />
        </View>
      </SubPage>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: gutter, paddingBottom: 20, gap: 14 },
  header: { gap: 8 },
  failed: { paddingHorizontal: gutter },
  form: { flexDirection: 'row', gap: 8, paddingHorizontal: gutter, paddingVertical: 10 },
  input: {
    flex: 1, minWidth: 0, minHeight: 50, paddingHorizontal: 14, borderWidth: 1.5, borderColor: colors.edge, borderRadius: 12,
    color: colors.text, fontFamily: fonts.body, fontSize: 16,
  },
});
