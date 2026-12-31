import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, gutter } from '@/theme';

import { MiniPlayer } from './mini-player';
import { IconButton, T } from './ui';

export function TopBar({ back }: { back?: boolean }) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: top }]}>
      {back ? (
        <IconButton icon="back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      ) : (
        <T style={styles.name}>SoundHome</T>
      )}
    </View>
  );
}

/** A scrolling page inside the tabs. */
export function TabPage({ children }: { children: ReactNode }) {
  return (
    <View style={styles.screen}>
      <TopBar />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </View>
  );
}

/** A page opened on top of the tabs. It keeps the small player at the bottom. */
export function SubPage({ children }: { children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <TopBar back />
      <View style={styles.fill}>{children}</View>
      <View style={{ backgroundColor: colors.deep }}>
        <MiniPlayer bottomSpace={bottom} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  bar: { paddingHorizontal: gutter - 8, minHeight: 52, justifyContent: 'center' },
  name: { fontFamily: fonts.wide, fontSize: 20, lineHeight: 52, letterSpacing: -0.4, paddingLeft: 8 },
  content: { paddingHorizontal: gutter, paddingTop: 4, paddingBottom: 28, gap: 26 },
});
