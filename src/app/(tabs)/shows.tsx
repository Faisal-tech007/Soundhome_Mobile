import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useShows } from '@/api/hooks';
import { TabPage } from '@/components/screen';
import { ShowCard } from '@/components/show-card';
import { Button, Loaded, T } from '@/components/ui';
import { useSignedIn } from '@/lib/actions';

export default function ShowsScreen() {
  const shows = useShows();
  const signedIn = useSignedIn();
  return (
    <TabPage>
      <T kind="title">Shows</T>
      <Loaded query={shows}>
        {({ items }) =>
          items.length ? (
            <View style={styles.list}>
              {items.map((show) => (
                <ShowCard key={show.id} show={show} />
              ))}
            </View>
          ) : (
            <T>No shows are on sale right now.</T>
          )
        }
      </Loaded>
      <Button look="outline" label="My tickets" onPress={signedIn(() => router.push('/tickets'))} />
    </TabPage>
  );
}

const styles = StyleSheet.create({ list: { gap: 12 } });
