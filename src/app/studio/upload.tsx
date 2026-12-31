import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { api } from '@/api';
import { useSend } from '@/api/hooks';
import type { PickedFile } from '@/api/types';
import { Check, Choice, Field, FileField, Problem } from '@/components/form';
import { SubScrollPage } from '@/components/screen';
import { Button, IconButton, T } from '@/components/ui';
import { useColors } from '@/theme';

const genres = ['Afrobeats', 'Amapiano', 'Highlife', 'Gospel', 'Hip hop', 'R&B', 'Fuji', 'Alté'];

export default function UploadScreen() {
  const colors = useColors();
  const [audio, setAudio] = useState<PickedFile | null>(null);
  const [cover, setCover] = useState<PickedFile | null>(null);
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState(genres[0]);
  const [subscribersFirst, setSubscribersFirst] = useState(false);
  const [splits, setSplits] = useState<{ handle: string; percent: string }[]>([]);
  const [rights, setRights] = useState(false);
  // Kept between tries, so a failed upload never makes the same song twice.
  const [songId, setSongId] = useState<string | null>(null);

  const publish = useSend(async () => {
    const id =
      songId ??
      (
        await api.createSong({
          title: title.trim(),
          genre,
          subscribersFirst,
          rightsConfirmed: true,
          splits: splits.map((s) => ({ handle: s.handle, percent: Number(s.percent) })),
        })
      ).id;
    setSongId(id);
    if (cover) await api.uploadCover(id, cover);
    await api.uploadAudio(id, audio!);
  });

  const splitsOk = splits.every((s) => /^[a-z0-9_]{3,30}$/.test(s.handle) && /^[1-9]\d?$/.test(s.percent));
  const mine = 100 - splits.reduce((sum, s) => sum + (Number(s.percent) || 0), 0);
  const ready = audio && title.trim() && rights && splitsOk && mine > 0;
  const changeSplit = (at: number, change: Partial<(typeof splits)[number]>) =>
    setSplits(splits.map((s, i) => (i === at ? { ...s, ...change } : s)));

  return (
    <SubScrollPage>
      <T kind="title">Upload a song</T>
      <View style={styles.group}>
        <FileField
          label="Choose a song file"
          type="audio/*"
          file={audio}
          onPick={(file) => {
            setAudio(file);
            if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));
          }}
        />
        <FileField label="Choose a cover picture" type="image/*" file={cover} onPick={setCover} />
        <Field label="Title" value={title} onChangeText={setTitle} maxLength={100} />
        <T kind="label">Genre</T>
        <Choice label="Genre" value={genre} onChange={setGenre} options={genres.map((g) => ({ value: g, label: g }))} />
      </View>
      <View style={styles.group}>
        <T kind="heading">Share the income</T>
        {splits.map((split, i) => (
          <View key={i} style={styles.split}>
            <Field
              label="Their handle"
              value={split.handle}
              onChangeText={(text) => changeSplit(i, { handle: text.toLowerCase().replace(/[@\s]/g, '') })}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <View style={styles.percent}>
              <Field label="Share, %" value={split.percent} onChangeText={(percent) => changeSplit(i, { percent })} keyboardType="number-pad" />
            </View>
            <IconButton icon="close" label={`Remove ${split.handle || 'this person'}`} onPress={() => setSplits(splits.filter((_, at) => at !== i))} />
          </View>
        ))}
        <T color={colors.muted}>
          {splits.length === 0
            ? 'All of this song’s income goes to you.'
            : mine > 0
              ? `You keep ${mine}%.`
              : 'The shares must leave something for you.'}
        </T>
        {splits.length < 10 && (
          <Button look="outline" label="Add someone" onPress={() => setSplits([...splits, { handle: '', percent: '20' }])} />
        )}
      </View>
      <View>
        <Check label="Subscribers hear it first, for 7 days" value={subscribersFirst} onChange={setSubscribersFirst} />
        <Check label="I own this song or have the rights to release it" value={rights} onChange={setRights} />
      </View>
      <View style={styles.group}>
        <Problem error={publish.error} />
        <Button
          label={publish.isPending ? 'Uploading…' : 'Publish'}
          disabled={!ready || publish.isPending}
          onPress={() => publish.mutate(undefined, { onSuccess: () => router.back() })}
        />
        {!ready && <T color={colors.muted}>Add a file and a title, and confirm the rights, to publish.</T>}
      </View>
    </SubScrollPage>
  );
}

const styles = StyleSheet.create({
  group: { gap: 14 },
  split: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  percent: { width: 92 },
});
