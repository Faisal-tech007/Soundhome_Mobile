import { router } from 'expo-router';

import { api } from '@/api';
import { useMe, useSend } from '@/api/hooks';
import type { ArtistInput, PickedFile } from '@/api/types';
import { ArtistForm } from '@/components/artist-form';
import { SubScrollPage } from '@/components/screen';
import { T } from '@/components/ui';

export default function ProfileScreen() {
  const artist = useMe()?.artist;
  const save = useSend(async ({ input, picture }: { input: ArtistInput; picture: PickedFile | null }) => {
    const { name, city, bio } = input;
    await api.updateArtist({ name, city, bio });
    if (picture) await api.uploadPicture(artist!.id, picture);
  });
  if (!artist) return null;
  return (
    <SubScrollPage>
      <T kind="title">Your artist page</T>
      <T>Your handle is @{artist.handle}.</T>
      <ArtistForm
        artist={artist}
        button="Save"
        error={save.error}
        busy={save.isPending}
        onSend={(input, picture) => save.mutate({ input, picture }, { onSuccess: () => router.back() })}
      />
    </SubScrollPage>
  );
}
