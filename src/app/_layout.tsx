import { Archivo_400Regular } from '@expo-google-fonts/archivo/400Regular';
import { Archivo_600SemiBold } from '@expo-google-fonts/archivo/600SemiBold';
import { Archivo_700Bold } from '@expo-google-fonts/archivo/700Bold';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';

import { queryClient } from '@/api/hooks';
import { AdScreen } from '@/components/ad-screen';
import { useColors } from '@/theme';

SplashScreen.preventAutoHideAsync();

// A link straight to an artist still gets the tabs underneath, so Back has somewhere to go.
export const unstable_settings = { initialRouteName: '(tabs)' };

export default function RootLayout() {
  const colors = useColors();
  const [fontsLoaded, fontsFailed] = useFonts({
    Archivo_400Regular,
    Archivo_600SemiBold,
    Archivo_700Bold,
    ArchivoWide_800ExtraBold: require('@/assets/fonts/ArchivoWide-ExtraBold.ttf'),
  });
  const ready = fontsLoaded || !!fontsFailed;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <View style={{ flex: 1, backgroundColor: colors.deep }}>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="player" options={{ animation: 'slide_from_bottom' }} />
        </Stack>
        <AdScreen />
      </View>
    </QueryClientProvider>
  );
}
