import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { LocationMovedBanner } from '@/components/location/LocationMovedBanner';
import { LocationSearchModal } from '@/components/location/LocationSearchModal';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { CartProvider } from '@/context/CartContext';
import { LocationProvider } from '@/context/LocationContext';
import '@/global.css';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GluestackUIProvider mode="light">
        <LocationProvider>
          <CartProvider>
            <AnimatedSplashOverlay />
            <Stack screenOptions={{ headerShown: false }} />
            <LocationSearchModal />
            <LocationMovedBanner />
          </CartProvider>
        </LocationProvider>
      </GluestackUIProvider>
    </GestureHandlerRootView>
  );
}
