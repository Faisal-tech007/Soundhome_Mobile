import { useQuery } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { api } from '@/api';
import { errorText, queryClient, useCheckout, useSend } from '@/api/hooks';
import type { Checkout, CheckoutRequest } from '@/api/types';
import { Problem } from '@/components/form';
import { SubScrollPage } from '@/components/screen';
import { Button, T } from '@/components/ui';
import { naira } from '@/lib/format';
import { useColors } from '@/theme';

type Params = { kind: CheckoutRequest['kind']; artistId: string; showId: string; tierId: string; quantity: string };

function toRequest(p: Params): CheckoutRequest {
  if (p.kind === 'fanSubscription') return { kind: p.kind, artistId: p.artistId };
  if (p.kind === 'tickets') return { kind: p.kind, showId: p.showId, tierId: p.tierId, quantity: Number(p.quantity) };
  return { kind: 'premium' };
}

const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** Every payment in the app goes through here. */
export default function CheckoutScreen() {
  const colors = useColors();
  const params = useLocalSearchParams<Params>();
  const [key] = useState(() => randomUUID());
  const checkout = useCheckout(toRequest(params), key);
  return (
    <SubScrollPage>
      {checkout.data ? (
        <Pay first={checkout.data} />
      ) : checkout.isError ? (
        <>
          <T>{errorText(checkout.error)}</T>
          <Button look="outline" label="Go back" onPress={leave} />
        </>
      ) : (
        <T color={colors.muted}>Getting your payment ready…</T>
      )}
    </SubScrollPage>
  );
}

function Pay({ first }: { first: Checkout }) {
  const colors = useColors();
  const [waiting, setWaiting] = useState(false);
  const sandbox = useSend(() => api.sandboxPay(first.id));
  // Once the payment page has been opened, keep asking until the payment lands.
  const latest = useQuery({
    queryKey: ['checkout-status', first.id],
    queryFn: () => api.getCheckout(first.id),
    initialData: first,
    refetchInterval: ({ state }) => (waiting && state.data?.status === 'pending' ? 3000 : false),
  });
  const { status, payUrl, amountKobo, artistKeepsKobo, description } = latest.data;
  const paid = status === 'paid';
  useEffect(() => {
    if (paid) queryClient.invalidateQueries();
  }, [paid]);

  if (paid) return <Paid checkout={latest.data} />;
  if (status === 'expired') {
    return (
      <>
        <T kind="title">This payment ran out of time</T>
        <T>You were not charged. Go back and start again.</T>
        <Button label="Go back" onPress={leave} />
      </>
    );
  }
  return (
    <>
      <View style={styles.words}>
        <T>{description}</T>
        <T kind="title" style={styles.amount}>
          {naira(amountKobo)}
        </T>
      </View>
      {artistKeepsKobo !== null && (
        <View style={[styles.share, { backgroundColor: colors.card }]}>
          <T kind="strong">The artist gets {naira(artistKeepsKobo)}</T>
          <T kind="small" color={colors.muted}>
            SoundHome keeps {naira(amountKobo - artistKeepsKobo)}
          </T>
        </View>
      )}
      {payUrl ? (
        <Button
          label={waiting ? 'Open the payment page again' : `Pay ${naira(amountKobo)}`}
          onPress={() => {
            setWaiting(true);
            void Linking.openURL(payUrl);
          }}
        />
      ) : (
        <Button label={`Pay ${naira(amountKobo)}`} disabled={sandbox.isPending} onPress={() => sandbox.mutate(undefined)} />
      )}
      {waiting && <T color={colors.muted}>Waiting for your payment. This page changes by itself.</T>}
      <Problem error={sandbox.error} />
      {first.sandbox && (
        <T kind="small" color={colors.muted}>
          This is a test payment. No money moves.
        </T>
      )}
    </>
  );
}

function Paid({ checkout }: { checkout: Checkout }) {
  const words = {
    premium: { title: 'You’re on Premium', text: 'No more ads, and artists earn more each time you play them.' },
    fanSubscription: { title: 'You’re subscribed', text: 'You can now read their private posts and hear new songs first.' },
    tickets: { title: 'You’re going', text: 'Show the code on your ticket at the door.' },
  }[checkout.kind];
  return (
    <>
      <View style={styles.words}>
        <T kind="title">{words.title}</T>
        <T>{words.text}</T>
      </View>
      {checkout.kind === 'tickets' && <Button label="See my tickets" onPress={() => router.replace('/tickets')} />}
      <Button look={checkout.kind === 'tickets' ? 'outline' : 'accent'} label="Done" onPress={leave} />
    </>
  );
}

const styles = StyleSheet.create({
  words: { gap: 8 },
  amount: { fontSize: 40, lineHeight: 46 },
  share: { borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, gap: 2 },
});
