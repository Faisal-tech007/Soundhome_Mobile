import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMe } from '@/api/hooks';
import { fonts, gutter, useColors } from '@/theme';

import { MiniPlayer } from './mini-player';
import { IconButton, T } from './ui';

type Side = 'fan' | 'artist';

/** People with an artist account move between the two sides here. */
function SideSwitch({ side }: { side: Side }) {
  const colors = useColors();
  const option = (value: Side, label: string) => {
    const on = side === value;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: on }}
        accessibilityLabel={`${label} side`}
        onPress={() => !on && router.replace(value === 'artist' ? '/studio' : '/')}
        style={[styles.side, on && { backgroundColor: colors.text }]}>
        <T kind="label" color={on ? colors.background : colors.text}>
          {label}
        </T>
      </Pressable>
    );
  };
  return (
    <View style={[styles.sides, { borderColor: colors.edge }]}>
      {option('fan', 'Fan')}
      {option('artist', 'Artist')}
    </View>
  );
}

export function TopBar({ back, side = 'fan' }: { back?: boolean; side?: Side }) {
  const { top } = useSafeAreaInsets();
  const me = useMe();
  return (
    <View style={[styles.bar, { paddingTop: top + 4 }]}>
      {back ? (
        <IconButton icon="back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      ) : (
        <>
          <T style={styles.name}>SoundHome</T>
          {me?.artist && <SideSwitch side={side} />}
        </>
      )}
    </View>
  );
}

/** A scrolling page inside the tabs. */
export function TabPage({ children, side }: { children: ReactNode; side?: Side }) {
  const colors = useColors();
  return (
    <View style={[styles.fill, { backgroundColor: colors.background }]}>
      <TopBar side={side} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </View>
  );
}

/** A page opened on top of the tabs. It keeps the small player at the bottom. */
export function SubPage({ children }: { children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  const colors = useColors();
  return (
    <KeyboardAvoidingView
      style={[styles.fill, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <TopBar back />
      <View style={styles.fill}>{children}</View>
      <MiniPlayer bottomSpace={bottom} />
    </KeyboardAvoidingView>
  );
}

/** A scrolling page opened on top of the tabs, such as a form. */
export function SubScrollPage({ children }: { children: ReactNode }) {
  return (
    <SubPage>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SubPage>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: gutter - 8, paddingBottom: 4, minHeight: 56 },
  name: { fontFamily: fonts.wide, fontSize: 20, lineHeight: 28, letterSpacing: -0.4, paddingLeft: 8 },
  sides: { flexDirection: 'row', borderWidth: 1.5, borderRadius: 24, padding: 2, marginRight: 8 },
  side: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, justifyContent: 'center' },
  content: { paddingHorizontal: gutter, paddingTop: 4, paddingBottom: 28, gap: 26 },
});
