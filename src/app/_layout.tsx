import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { LocationSearchModal } from '@/components/location/LocationSearchModal';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { LocationProvider } from '@/context/LocationContext';
import '@/global.css';
import { Redirect, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

SplashScreen.preventAutoHideAsync();

function AuthenticatedLocationModal() {
  const { user } = useAuth();
  if (!user) return null;
  return <LocationSearchModal />;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <GluestackUIProvider mode="light">
          <AuthProvider>
            <LocationProvider>
              <CartProvider>
                <AnimatedSplashOverlay />
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="login" />
                  <Stack.Screen name="otp" />
                  <Stack.Screen name="index" />
                </Stack>
                <AuthenticatedLocationModal />
              </CartProvider>
            </LocationProvider>
          </AuthProvider>
        </GluestackUIProvider>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}
