import '../src/lib/polyfills';
import { useFonts } from 'expo-font';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppDataProvider } from '../src/store/AppDataContext';
import { SettingsProvider } from '../src/store/SettingsContext';
import { AmbientSoundController } from '../src/components/AmbientSoundController';
import { AppLockGate } from '../src/components/AppLockGate';
import { GlitchTransitionOverlay } from '../src/components/GlitchTransitionOverlay';
import { SaveErrorBanner } from '../src/components/SaveErrorBanner';
import { WinFlashOverlay } from '../src/components/WinFlashOverlay';
import { Platform, View } from 'react-native';
import { WinFlashProvider } from '../src/store/WinFlashContext';
import { PurchasesBootstrap } from '../src/components/PurchasesBootstrap';
import { ThemeProvider } from '../src/theme/ThemeContext';
import { useAppTheme } from '../src/theme/useAppTheme';

// Everything below the ThemeProvider, so `useAppTheme` resolves the live theme.
function ThemedApp() {
  const { colors } = useAppTheme();
  return (
    <SettingsProvider>
      <AppDataProvider>
        <PurchasesBootstrap />
        <StatusBar style="light" />
        <AppLockGate>
          <WinFlashProvider>
            <AmbientSoundController />
            <SaveErrorBanner />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'fade',
              }}
            />
            <GlitchTransitionOverlay />
            <WinFlashOverlay />
          </WinFlashProvider>
        </AppLockGate>
      </AppDataProvider>
    </SettingsProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'LCD-Bold': require('../assets/fonts/LCD-Bold.ttf'),
    'LCD2-Bold': require('../assets/fonts/LCD2-Bold.ttf'),
    'ChakraPetch-Regular': require('../assets/fonts/ChakraPetch-Regular.ttf'),
    'ChakraPetch-Medium': require('../assets/fonts/ChakraPetch-Medium.ttf'),
    'ChakraPetch-SemiBold': require('../assets/fonts/ChakraPetch-SemiBold.ttf'),
    // Load icon fonts through Metro at runtime; do not copy node_modules fonts via the expo-font config plugin.
    ...Ionicons.font,
    ...MaterialCommunityIcons.font,
  });

  useEffect(() => {
    if (Platform.OS === 'web') return;
    import('expo-notifications').then((Notifications) => {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
    });
  }, []);

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: '#000000' }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <ThemedApp />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
