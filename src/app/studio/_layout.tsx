import { Redirect, Stack } from 'expo-router';

import { useMe } from '@/api/hooks';
import { artistColors, ColorContext } from '@/theme';

export const unstable_settings = { initialRouteName: '(tabs)' };

/** The artist side. Everything inside is only for people with an artist account. */
export default function StudioLayout() {
  const me = useMe();
  if (me === undefined) return null;
  if (!me?.artist) return <Redirect href={me ? '/become-artist' : '/sign-in'} />;
  return (
    <ColorContext value={artistColors}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: artistColors.background } }} />
    </ColorContext>
  );
}
