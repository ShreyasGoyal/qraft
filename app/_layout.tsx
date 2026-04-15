import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useColorScheme, View } from 'react-native';
import { darkTheme, lightTheme } from '@/theme/colors';
import { useProvideProStatus } from '@/lib/useProStatus';
import { initAds } from '@/lib/ads';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const scheme = useColorScheme();
  const theme = scheme === 'light' ? lightTheme : darkTheme;
  useProvideProStatus();

  useEffect(() => {
    initAds().catch((err) => {
      if (__DEV__) console.warn('[ads] init failed', err);
    });
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: theme.bg }}>
      <SafeAreaProvider>
        <StatusBar style={scheme === 'light' ? 'dark' : 'light'} />
        <View style={{ flex: 1, backgroundColor: theme.bg }}>
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: theme.bg },
              headerTitleStyle: { color: theme.text },
              headerTintColor: theme.text,
              contentStyle: { backgroundColor: theme.bg },
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="editor/[type]" options={{ title: 'Create QR' }} />
            <Stack.Screen
              name="pro"
              options={{ presentation: 'modal', title: 'qraft Pro' }}
            />
            <Stack.Screen name="batch" options={{ title: 'Batch generate' }} />
          </Stack>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
