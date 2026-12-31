import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { api } from '@/api';
import { usePricing, useSend } from '@/api/hooks';
import type { PickedFile } from '@/api/types';
import { Field, FileField, Problem } from '@/components/form';
import { SubScrollPage } from '@/components/screen';
import { Button, IconButton, T } from '@/components/ui';
import { naira, parseNaira, parseShowTime, showTime } from '@/lib/format';
import { useColors } from '@/theme';

type TierText = { name: string; price: string; capacity: string };
/** The least the Accounts service accepts for a ticket. */
const LOWEST_PRICE = 10_000;

export default function NewShowScreen() {
  const colors = useColors();
  const pricing = usePricing();
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [poster, setPoster] = useState<PickedFile | null>(null);
  const [tiers, setTiers] = useState<TierText[]>([{ name: 'Regular', price: '', capacity: '' }]);
  const [showId, setShowId] = useState<string | null>(null);

  const startsAt = parseShowTime(date, time);
  const [openedAt] = useState(() => Date.now());
  const inFuture = !!startsAt && Date.parse(startsAt) > openedAt;
  const read = tiers.map((t) => ({ name: t.name.trim(), priceKobo: parseNaira(t.price) ?? 0, capacity: /^\d{1,6}$/.test(t.capacity) ? Number(t.capacity) : 0 }));
  const tiersOk = read.every((t) => t.name && t.priceKobo >= LOWEST_PRICE && t.capacity >= 1 && t.capacity <= 100_000);
  const ready = name.trim() && venue.trim() && city.trim() && inFuture && tiersOk;
  const soldOut = read.reduce((sum, t) => sum + t.priceKobo * t.capacity, 0);

  const add = useSend(async () => {
    const id = showId ?? (await api.createShow({ name: name.trim(), venue: venue.trim(), city: city.trim(), startsAt: startsAt!, tiers: read })).id;
    setShowId(id);
    if (poster) await api.uploadPoster(id, poster);
  });
  const change = (at: number, part: Partial<TierText>) => setTiers(tiers.map((t, i) => (i === at ? { ...t, ...part } : t)));

  return (
    <SubScrollPage>
      <T kind="title">Add a show</T>
      <View style={styles.group}>
        <Field label="Name" value={name} onChangeText={setName} maxLength={80} />
        <Field label="Venue" value={venue} onChangeText={setVenue} maxLength={80} />
        <Field label="City" value={city} onChangeText={setCity} maxLength={60} />
        <View style={styles.row}>
          <Field label="Date" value={date} onChangeText={setDate} placeholder="29/01/2027" keyboardType="numbers-and-punctuation" />
          <Field label="Time" value={time} onChangeText={setTime} placeholder="19:00" keyboardType="numbers-and-punctuation" />
        </View>
        {!!date && !!time && (
          <T color={inFuture ? colors.muted : colors.accent}>
            {!startsAt ? 'Write the date like 29/01/2027 and the time like 19:00.' : inFuture ? showTime(startsAt) : 'That date has passed.'}
          </T>
        )}
        <FileField label="Choose a poster" type="image/*" file={poster} onPick={setPoster} />
      </View>
      <View style={styles.group}>
        <T kind="heading">Tickets</T>
        {tiers.map((tier, i) => (
          <View key={i} style={[styles.tier, { borderColor: colors.line }]}>
            <View style={styles.row}>
              <Field label="Ticket type" value={tier.name} onChangeText={(text) => change(i, { name: text })} maxLength={40} />
              {tiers.length > 1 && (
                <IconButton icon="close" label={`Remove ${tier.name || 'this ticket type'}`} onPress={() => setTiers(tiers.filter((_, at) => at !== i))} />
              )}
            </View>
            <View style={styles.row}>
              <Field label="Price, ₦" value={tier.price} onChangeText={(price) => change(i, { price })} keyboardType="decimal-pad" />
              <Field label="How many" value={tier.capacity} onChangeText={(capacity) => change(i, { capacity })} keyboardType="number-pad" />
            </View>
          </View>
        ))}
        {tiers.length < 6 && (
          <Button look="outline" label="Add a ticket type" onPress={() => setTiers([...tiers, { name: '', price: '', capacity: '' }])} />
        )}
        {pricing && soldOut > 0 && (
          <T>If it sells out you keep {naira(soldOut - Math.round((soldOut * pricing.ticketCutPercent) / 100))}, after our {pricing.ticketCutPercent}%.</T>
        )}
      </View>
      <View style={styles.group}>
        <Problem error={add.error} />
        <Button
          label="Put tickets on sale"
          disabled={!ready || add.isPending}
          onPress={() => add.mutate(undefined, { onSuccess: () => router.back() })}
        />
        {!ready && <T color={colors.muted}>Fill in everything, with tickets from {naira(LOWEST_PRICE)}, to start selling.</T>}
      </View>
    </SubScrollPage>
  );
}

const styles = StyleSheet.create({
  group: { gap: 14 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  tier: { gap: 12, borderWidth: 1, borderRadius: 12, padding: 14 },
});
