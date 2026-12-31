import { useFollow } from '@/api/hooks';
import type { ArtistRef } from '@/api/types';
import { useSignedIn } from '@/lib/actions';

import { Button } from './ui';

export function FollowButton({ artist, following, pill }: { artist: ArtistRef; following: boolean; pill?: boolean }) {
  const follow = useFollow();
  const signedIn = useSignedIn();
  return (
    <Button
      pill={pill}
      look="outline"
      label={following ? 'Following' : 'Follow'}
      accessibilityLabel={`${following ? 'Stop following' : 'Follow'} ${artist.name}`}
      onPress={signedIn(() => follow.mutate({ id: artist.id, following: !following }))}
    />
  );
}
