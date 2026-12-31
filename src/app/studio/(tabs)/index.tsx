import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useEarnings, useEarningsSummary, useMe } from '@/api/hooks';
import type { EarningEntry, EarningSource, EarningsSummary } from '@/api/types';
import { Choice, LinkRow } from '@/components/form';
import { TabPage } from '@/components/screen';
import { Button, Loaded, T } from '@/components/ui';
import { monthName, naira, timeAgo } from '@/lib/format';
import { useColors } from '@/theme';

const sourceNames: Record<EarningSource, string> = {
  tickets: 'Tickets',
  fanSubscription: 'Subscribers',
  playsPremium: 'Plays by Premium listeners',
  playsAds: 'Plays by free listeners',
  promotion: 'Promotion',
  withdrawal: 'Withdrawal',
};

export default function EarningsScreen() {
  const colors = useColors();
  const me = useMe();
  const summary = useEarningsSummary();
  return (
    <TabPage side="artist">
      <Loaded query={summary}>
        {(data) => (
          <>
            <View style={[styles.balance, { backgroundColor: colors.accent }]}>
              <T kind="strong" color={colors.onAccent}>
                {me?.artist?.name}
              </T>
              <View>
                <T color={colors.onAccent}>Ready to withdraw</T>
                <T kind="title" style={styles.amount} color={colors.onAccent} numberOfLines={1} adjustsFontSizeToFit>
                  {naira(data.availableKobo)}
                </T>
              </View>
              <Button look="dark" label="Withdraw to my bank" onPress={() => router.push('/studio/withdraw')} />
            </View>
            <Month summary={data} />
          </>
        )}
      </Loaded>
      <Entries />
      <LinkRow title="Edit my artist page" onPress={() => router.push('/studio/profile')} />
    </TabPage>
  );
}

function Month({ summary }: { summary: EarningsSummary }) {
  const colors = useColors();
  const most = Math.max(1, ...summary.bySource.map((s) => s.netKobo));
  return (
    <View style={styles.section}>
      <T kind="heading">
        {monthName(summary.month)}: {naira(summary.earnedKobo)}
      </T>
      {summary.bySource.map((s) => (
        <View key={s.source} style={styles.source} accessible>
          <View style={styles.line}>
            <T style={styles.fill}>{sourceNames[s.source]}</T>
            <T kind="strong">{naira(s.netKobo)}</T>
          </View>
          <View style={[styles.track, { backgroundColor: colors.card }]}>
            <View style={[styles.bar, { backgroundColor: colors.accent, width: `${(s.netKobo / most) * 100}%` }]} />
          </View>
        </View>
      ))}
      <T kind="small" color={colors.muted}>
        What you earned this month, after SoundHome’s share.
      </T>
    </View>
  );
}

function Entries() {
  const [source, setSource] = useState<EarningSource | undefined>();
  const entries = useEarnings(source);
  return (
    <View style={styles.section}>
      <T kind="heading">Every payment</T>
      <Choice
        label="Show"
        value={source}
        onChange={setSource}
        options={[
          { value: undefined, label: 'All' },
          { value: 'tickets', label: 'Tickets' },
          { value: 'fanSubscription', label: 'Subscribers' },
          { value: 'playsPremium', label: 'Premium plays' },
          { value: 'playsAds', label: 'Free plays' },
          { value: 'withdrawal', label: 'Withdrawals' },
        ]}
      />
      <Loaded query={entries}>
        {({ pages }) => {
          const items = pages.flatMap((p) => p.items);
          return (
            <View>
              {items.map((entry) => (
                <Entry key={entry.id} entry={entry} />
              ))}
              {items.length === 0 && <T>Nothing here yet.</T>}
              {entries.hasNextPage && <Button look="outline" label="Show more" onPress={() => entries.fetchNextPage()} />}
            </View>
          );
        }}
      </Loaded>
    </View>
  );
}

function Entry({ entry }: { entry: EarningEntry }) {
  const colors = useColors();
  return (
    <View style={[styles.entry, { borderTopColor: colors.line }]} accessible>
      <View style={styles.fill}>
        <T kind="strong">{sourceNames[entry.source]}</T>
        <T kind="small">{entry.label}</T>
        <T kind="small" color={colors.muted}>
          {timeAgo(entry.occurredAt)}
          {entry.cutKobo > 0 && `. ${naira(entry.grossKobo)} paid, ${naira(entry.cutKobo)} SoundHome share`}
        </T>
      </View>
      <T kind="strong" color={entry.netKobo < 0 ? colors.muted : colors.text}>
        {entry.netKobo > 0 && '+'}
        {naira(entry.netKobo)}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  balance: { borderRadius: 18, padding: 20, gap: 16 },
  amount: { fontSize: 40, lineHeight: 48 },
  section: { gap: 14 },
  source: { gap: 6 },
  line: { flexDirection: 'row', gap: 12 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  bar: { height: 8, borderRadius: 4 },
  entry: { flexDirection: 'row', gap: 12, paddingVertical: 14, borderTopWidth: 1 },
});
