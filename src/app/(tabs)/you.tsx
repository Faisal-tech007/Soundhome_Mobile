import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { api } from '@/api';
import { useFollowing, useLikedSongs, useMe, usePricing, useSend, useSubscriptions } from '@/api/hooks';
import type { User } from '@/api/types';
import { ArtistStrip } from '@/components/artist-strip';
import { LinkRow } from '@/components/form';
import { TabPage } from '@/components/screen';
import { SongRow } from '@/components/song-row';
import { Button, Loaded, T } from '@/components/ui';
import { naira, shortDate } from '@/lib/format';
import { player } from '@/player';
import { useColors } from '@/theme';

export default function YouScreen() {
  const me = useMe();
  return (
    <TabPage>
      {me && <Account me={me} />}
      {me === null && (
        <>
          <T kind="title">You</T>
          <T>Sign in to play songs, follow artists, buy tickets and keep the songs you like.</T>
          <Button label="Sign in or create an account" onPress={() => router.push('/sign-in')} />
        </>
      )}
    </TabPage>
  );
}

function Account({ me }: { me: User }) {
  const colors = useColors();
  const following = useFollowing();
  const liked = useLikedSongs();
  const subscriptions = useSubscriptions();
  const signOut = useSend(() => {
    player.close();
    return api.signOut();
  });
  return (
    <>
      <T kind="title">{me.displayName}</T>
      <Plan premium={me.premium} />
      <View>
        <LinkRow title="My tickets" onPress={() => router.push('/tickets')} />
        {!me.artist && <LinkRow title="Open an artist account" onPress={() => router.push('/become-artist')} />}
      </View>
      <View style={styles.section}>
        <T kind="heading">Subscriptions</T>
        <Loaded query={subscriptions}>
          {({ items }) =>
            items.length ? (
              <View>
                {items.map((s) => (
                  <LinkRow
                    key={s.artistId}
                    title={s.artistName}
                    note={`Until ${shortDate(s.expiresAt)}`}
                    onPress={() => router.push({ pathname: '/artist/[id]', params: { id: s.artistId } })}
                  />
                ))}
              </View>
            ) : (
              <T color={colors.muted}>Subscribe to an artist to see their private posts and hear songs early.</T>
            )
          }
        </Loaded>
      </View>
      <View style={styles.section}>
        <T kind="heading">Artists you follow</T>
        <Loaded query={following}>
          {({ items }) =>
            items.length ? <ArtistStrip artists={items} /> : <T color={colors.muted}>Follow an artist and they show up here.</T>
          }
        </Loaded>
      </View>
      <View style={styles.section}>
        <T kind="heading">Liked songs</T>
        <Loaded query={liked}>
          {({ items }) =>
            items.length ? (
              <View>
                {items.map((song) => (
                  <SongRow key={song.id} song={song} list={items} />
                ))}
              </View>
            ) : (
              <T color={colors.muted}>Tap the heart on a song to keep it here.</T>
            )
          }
        </Loaded>
      </View>
      <Button look="outline" label="Sign out" onPress={() => signOut.mutate(undefined)} />
    </>
  );
}

function Plan({ premium }: { premium: User['premium'] }) {
  const colors = useColors();
  const pricing = usePricing();
  if (premium.active) {
    return (
      <View style={[styles.plan, { backgroundColor: colors.card }]}>
        <T kind="heading">Premium</T>
        <T>No ads{premium.expiresAt && ` until ${shortDate(premium.expiresAt)}`}.</T>
      </View>
    );
  }
  return (
    <View style={[styles.plan, { backgroundColor: colors.accent }]}>
      <T kind="heading" color={colors.onAccent}>
        Free, with ads
      </T>
      <T color={colors.onAccent}>Premium takes the ads away and pays artists more for each play.</T>
      <Button
        look="dark"
        label={pricing ? `Premium, ${naira(pricing.premiumMonthlyKobo)} a month` : 'Get Premium'}
        onPress={() => router.push({ pathname: '/checkout', params: { kind: 'premium' } })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  plan: { borderRadius: 16, padding: 20, gap: 12 },
});
