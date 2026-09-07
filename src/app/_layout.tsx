import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { LocationPermissionGate } from '@/components/location/LocationPermissionGate';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { useAuthStore } from '@/store/authStore';
import { LocationProvider } from '@/context/LocationContext';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/api/queryClient';
import '@/global.css';
import { Redirect, Stack, usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { AppState, BackHandler, LogBox, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { socketManager } from '@/lib/socket';
import { CustomerNotificationProvider } from '@/components/notifications/CustomerNotificationProvider';
import { CompulsoryReviewProvider } from '@/components/review/CompulsoryReviewProvider';

LogBox.ignoreLogs([
  'Cannot connect to Expo CLI',
  "Can't perform a React state update on a component that hasn't mounted yet",
  "React state update on a component that hasn't mounted yet",
]);

SplashScreen.preventAutoHideAsync();

function GlobalBackHandler() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === '/' || pathname === '/login' || pathname === '/otp') return;

    const onBackPress = () => {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/');
      }
      return true;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [pathname, router]);

  return null;
}

function GlobalAppStateSync() {
  useEffect(() => {
    // When real-time socket synchronizes or app returns to foreground,
    // only refetch active dynamic queries if they have actually exceeded their staleTime
    const unsubscribeSync = socketManager.onSync(() => {
      queryClient.invalidateQueries({ queryKey: ['cart'], stale: true, refetchType: 'active' });
      queryClient.invalidateQueries({ queryKey: ['bookings'], stale: true, refetchType: 'active' });
    });

    const sub = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        socketManager.connect();
        queryClient.invalidateQueries({ queryKey: ['cart'], stale: true, refetchType: 'active' });
        queryClient.invalidateQueries({ queryKey: ['bookings'], stale: true, refetchType: 'active' });
      }
    });

    return () => {
      unsubscribeSync();
      sub.remove();
    };
  }, []);
  return null;
}

export default function RootLayout() {
  const hydrateSession = useAuthStore((s) => s.hydrateSession);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <GlobalAppStateSync />
        <CustomerNotificationProvider>
          <CompulsoryReviewProvider>
            <BottomSheetModalProvider>
              <GluestackUIProvider mode="light">
                <LocationProvider>
                  <GlobalBackHandler />
                  <AnimatedSplashOverlay />
                  <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="login" />
                    <Stack.Screen name="otp" />
                    <Stack.Screen name="index" />
                  </Stack>
                  <LocationPermissionGate />
                </LocationProvider>
              </GluestackUIProvider>
            </BottomSheetModalProvider>
          </CompulsoryReviewProvider>
        </CustomerNotificationProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
