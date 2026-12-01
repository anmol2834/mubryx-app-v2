import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { LocationPermissionGate } from '@/components/location/LocationPermissionGate';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { useAuthStore } from '@/store/authStore';
import { LocationProvider } from '@/context/LocationContext';
import { QueryClientProvider, focusManager } from '@tanstack/react-query';
import { queryClient } from '@/api/queryClient';
import '@/global.css';
import { Redirect, Stack, usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { AppState, AppStateStatus, BackHandler, LogBox, View } from 'react-native';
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

/** Query roots that carry live booking state. */
const REALTIME_QUERY_ROOTS = ['bookings', 'booking', 'notifications'] as const;

function invalidateRealtimeQueries(refetchType: 'active' | 'all' = 'active') {
  REALTIME_QUERY_ROOTS.forEach((root) =>
    queryClient.invalidateQueries({ queryKey: [root], refetchType }),
  );
}

/**
 * Keeps server state fresh no matter what happens to the socket:
 *  - resync (non-recovered reconnect, long background, degraded polling) →
 *    refetch live booking queries over REST,
 *  - foreground → React Query focus refetch (stale queries only).
 */
function GlobalAppStateSync() {
  useEffect(() => {
    // React Query's focus handling is a no-op in React Native unless wired to AppState.
    // Ignore transient Android 'inactive' blips (modals/permissions/dialogs) so focus
    // refetches only fire when genuinely returning from background.
    focusManager.setEventListener((handleFocus) => {
      const sub = AppState.addEventListener('change', (state) => {
        if (state === 'inactive') return;
        handleFocus(state === 'active');
      });
      return () => sub.remove();
    });

    // One owner per trigger (no overlapping refetches):
    //  - foreground  → React Query focus refetch (stale queries only)
    //  - reconnect without session recovery / degraded polling → resync here
    const unsubscribeResync = socketManager.onResync((reason) => {
      if (reason === 'foreground') return;
      invalidateRealtimeQueries('active');
    });

    let prevState: AppStateStatus = (AppState.currentState as AppStateStatus) || 'active';
    let lastCartResumeAt = 0;
    const sub = AppState.addEventListener('change', (nextAppState) => {
      const wasBackground = prevState === 'background';
      prevState = nextAppState;
      if (wasBackground && nextAppState === 'active') {
        socketManager.connect();
        const now = Date.now();
        if (now - lastCartResumeAt >= 10000) {
          lastCartResumeAt = now;
          queryClient.invalidateQueries({ queryKey: ['cart'], refetchType: 'active' });
        }
      }
    });

    return () => {
      unsubscribeResync();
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
