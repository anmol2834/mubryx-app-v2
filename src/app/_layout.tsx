import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import '@/global.css';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <GluestackUIProvider mode="light">
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }} />
    </GluestackUIProvider>
  );
}
