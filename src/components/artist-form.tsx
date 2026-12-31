import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { ArtistAccount, ArtistInput, PickedFile } from '@/api/types';

import { Field, FileField, Problem } from './form';
import { Button } from './ui';

type Props = {
  artist?: ArtistAccount;
  button: string;
  error: unknown;
  busy: boolean;
  onSend: (input: ArtistInput, picture: PickedFile | null) => void;
};

/** Opens an artist account, or changes one. The handle is fixed once chosen. */
export function ArtistForm({ artist, button, error, busy, onSend }: Props) {
  const [name, setName] = useState(artist?.name ?? '');
  const [handle, setHandle] = useState(artist?.handle ?? '');
  const [city, setCity] = useState(artist?.city ?? '');
  const [bio, setBio] = useState(artist?.bio ?? '');
  const [picture, setPicture] = useState<PickedFile | null>(null);
  const ready = !!name.trim() && /^[a-z0-9_]{3,30}$/.test(handle);
  return (
    <View style={styles.form}>
      <Field label="Artist name" value={name} onChangeText={setName} maxLength={60} />
      {!artist && (
        <Field
          label="Handle: 3 or more letters, numbers or _"
          value={handle}
          onChangeText={(text) => setHandle(text.toLowerCase().trim())}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={30}
        />
      )}
      <Field label="City" value={city} onChangeText={setCity} maxLength={60} />
      <Field label="About you" value={bio} onChangeText={setBio} multiline maxLength={300} />
      <FileField label={artist ? 'Choose a new photo' : 'Choose a photo'} type="image/*" file={picture} onPick={setPicture} />
      <Problem error={error} />
      <Button
        label={button}
        disabled={!ready || busy}
        onPress={() => onSend({ name: name.trim(), handle, city: city.trim(), bio: bio.trim() }, picture)}
      />
    </View>
  );
}

const styles = StyleSheet.create({ form: { gap: 16 } });
