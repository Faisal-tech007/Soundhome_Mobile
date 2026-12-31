import { useFollow } from '@/api/hooks';
import type { ArtistRef } from '@/api/types';

import { Button } from './ui';

export function FollowButton({ artist, following, pill }: { artist: ArtistRef; following: boolean; pill?: boolean }) {
  const follow = useFollow();
  return (
    <Button
      pill={pill}
      look={following || pill ? 'outline' : 'accent'}
      label={following ? 'Following' : 'Follow'}
      accessibilityLabel={`${following ? 'Stop following' : 'Follow'} ${artist.name}`}
      onPress={() => follow.mutate({ id: artist.id, following: !following })}
    />
  );
}
