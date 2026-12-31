import { Redirect, router } from 'expo-router';

import { api } from '@/api';
import { useMe, useSend } from '@/api/hooks';
import type { ArtistInput, PickedFile } from '@/api/types';
import { ArtistForm } from '@/components/artist-form';
import { SubScrollPage } from '@/components/screen';
import { T } from '@/components/ui';

export default function BecomeArtistScreen() {
  const me = useMe();
  const open = useSend(async ({ input, picture }: { input: ArtistInput; picture: PickedFile | null }) => {
    await api.becomeArtist(input);
    const artist = (await api.getMe())?.artist;
    // The account is open even if the photo fails. It can be added again from the artist side.
    if (artist && picture) await api.uploadPicture(artist.id, picture).catch(() => {});
  });
  if (me === null) return <Redirect href="/sign-in" />;
  return (
    <SubScrollPage>
      <T kind="title">Open your artist account</T>
      <T>Upload songs, sell tickets and talk to your fans. All your income lands in one account.</T>
      <ArtistForm
        button="Open my account"
        error={open.error}
        busy={open.isPending}
        onSend={(input, picture) => open.mutate({ input, picture }, { onSuccess: () => router.replace('/studio') })}
      />
    </SubScrollPage>
  );
}
