import { StyleSheet, View } from 'react-native';

import { useTickets } from '@/api/hooks';
import { SubScrollPage } from '@/components/screen';
import { Loaded, T } from '@/components/ui';
import { showTime } from '@/lib/format';
import { useColors } from '@/theme';

export default function TicketsScreen() {
  const colors = useColors();
  const tickets = useTickets();
  return (
    <SubScrollPage>
      <T kind="title">My tickets</T>
      <Loaded query={tickets}>
        {({ items }) =>
          items.length ? (
            <View style={styles.list}>
              {items.map(({ id, code, tierName, show }) => (
                <View key={id} style={[styles.ticket, { backgroundColor: colors.card }]}>
                  <View style={styles.words}>
                    <T kind="heading">{show.name}</T>
                    <T kind="label" color={colors.accent}>
                      {showTime(show.startsAt)}
                    </T>
                    <T kind="small" color={colors.muted}>
                      {show.artistName} at {show.venue}, {show.city}
                    </T>
                  </View>
                  <View style={[styles.stub, { borderColor: colors.edge }]}>
                    <T kind="label">{tierName}</T>
                    <T kind="heading" selectable>
                      {code}
                    </T>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <T>You have no tickets yet. Buy one from the Shows tab and it appears here.</T>
          )
        }
      </Loaded>
    </SubScrollPage>
  );
}

const styles = StyleSheet.create({
  list: { gap: 14 },
  ticket: { borderRadius: 14, padding: 18, gap: 16 },
  words: { gap: 4 },
  stub: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1.5, borderStyle: 'dashed', paddingTop: 14 },
});
