import { Link, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useMe, useShow } from '@/api/hooks';
import type { Show } from '@/api/types';
import { Artwork } from '@/components/artwork';
import { SubScrollPage } from '@/components/screen';
import { Button, IconButton, Loaded, T } from '@/components/ui';
import { useSignedIn } from '@/lib/actions';
import { naira, showTime } from '@/lib/format';
import { gutter, useColors } from '@/theme';

const MOST_TICKETS = 10;

export default function ShowScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const show = useShow(id);
  return (
    <SubScrollPage>
      <Loaded query={show}>{(data) => <Details show={data} />}</Loaded>
    </SubScrollPage>
  );
}

function Details({ show }: { show: Show }) {
  const colors = useColors();
  return (
    <>
      <View style={styles.poster}>
        <Artwork url={show.posterUrl} width="100%" height={260} />
      </View>
      <View style={styles.words}>
        <T kind="title">{show.name}</T>
        <T kind="strong" color={colors.accent}>
          {showTime(show.startsAt)}
        </T>
        <T>
          {show.venue}, {show.city}
        </T>
        <Link href={{ pathname: '/artist/[id]', params: { id: show.artist.id } }} asChild>
          <Pressable style={styles.artist}>
            <T style={styles.underline}>{show.artist.name}</T>
          </Pressable>
        </Link>
      </View>
      <Tickets show={show} />
    </>
  );
}

function Tickets({ show }: { show: Show }) {
  const colors = useColors();
  const signedIn = useSignedIn();
  const isMine = useMe()?.artist?.id === show.artist.id;
  const [tierId, setTierId] = useState(() => show.tiers.find((t) => t.remaining > 0)?.id);
  const [wanted, setWanted] = useState(1);
  const tier = show.tiers.find((t) => t.id === tierId);
  if (isMine) return <T color={colors.muted}>This is your show. Follow its sales on the artist side.</T>;
  if (!tier) return <T kind="strong">Sold out</T>;
  const most = Math.min(MOST_TICKETS, tier.remaining);
  const quantity = Math.min(wanted, most);
  return (
    <View style={styles.section}>
      <T kind="heading">Tickets</T>
      <View style={styles.section} accessibilityRole="radiogroup" accessibilityLabel="Ticket type">
        {show.tiers.map((t) => {
          const on = t.id === tierId;
          const soldOut = t.remaining === 0;
          return (
            <Pressable
              key={t.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on, disabled: soldOut }}
              disabled={soldOut}
              onPress={() => setTierId(t.id)}
              style={[styles.tier, { borderColor: on ? colors.accent : colors.edge }]}>
              <View style={styles.fill}>
                <T kind="strong">{t.name}</T>
                <T kind="small" color={colors.muted}>
                  {soldOut ? 'Sold out' : `${t.remaining.toLocaleString('en')} left`}
                </T>
              </View>
              <T kind="strong">{naira(t.priceKobo)}</T>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.quantity}>
        <T style={styles.fill}>How many?</T>
        <IconButton icon="minus" label="One ticket less" disabled={quantity <= 1} onPress={() => setWanted(quantity - 1)} />
        <T kind="strong" style={styles.number} accessibilityLiveRegion="polite">
          {quantity}
        </T>
        <IconButton icon="plus" label="One ticket more" disabled={quantity >= most} onPress={() => setWanted(quantity + 1)} />
      </View>
      <Button
        label={`Buy for ${naira(tier.priceKobo * quantity)}`}
        onPress={signedIn(() =>
          router.push({ pathname: '/checkout', params: { kind: 'tickets', showId: show.id, tierId: tier.id, quantity } }),
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  poster: { marginHorizontal: -gutter },
  words: { gap: 6 },
  artist: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  underline: { textDecorationLine: 'underline' },
  section: { gap: 12 },
  tier: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 16, paddingVertical: 10, borderWidth: 2, borderRadius: 12 },
  quantity: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  number: { minWidth: 28, textAlign: 'center' },
});
