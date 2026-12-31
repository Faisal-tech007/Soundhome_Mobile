import { BottomTabBar, Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, useColors } from '@/theme';

import { Icon, type IconName } from './icon';
import { MiniPlayer } from './mini-player';

type Tab = { name: string; title: string; icon: IconName };

/** The bar at the bottom, with the small player on top of it. Both sides of the app use it. */
export function AppTabs({ tabs }: { tabs: Tab[] }) {
  const { bottom } = useSafeAreaInsets();
  const colors = useColors();
  const screenOptions: ComponentProps<typeof Tabs>['screenOptions'] = {
    headerShown: false,
    sceneStyle: { backgroundColor: colors.background },
    tabBarActiveTintColor: colors.accent,
    tabBarInactiveTintColor: colors.muted,
    tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.line, height: 60 + bottom, paddingTop: 4 },
    tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16 },
    tabBarLabelPosition: 'below-icon',
  };
  return (
    <Tabs
      screenOptions={screenOptions}
      tabBar={(props) => (
        <View>
          <MiniPlayer />
          <BottomTabBar {...props} />
        </View>
      )}>
      {tabs.map(({ name, title, icon }) => (
        <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }) => <Icon name={icon} color={String(color)} /> }} />
      ))}
    </Tabs>
  );
}
