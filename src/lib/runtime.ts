/**
 * Runtime detection, decided once at startup.
 *
 * Expo Go is a shared sandbox app: remote push (FCM), custom notification
 * channels/sounds and background location are not available there (Expo SDK
 * 53+). Code that needs them must check `isExpoGo` and skip quietly instead of
 * calling into the missing native modules, which only produces warnings and
 * native errors. Development builds and store builds have everything.
 */
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { isRunningInExpoGo } from 'expo';

function detectExpoGo(): boolean {
  try {
    // Official check: looks for the ExpoGo native module itself.
    if (isRunningInExpoGo()) return true;
  } catch {
    // Older runtimes without the helper fall through to the constants below.
  }
  return (
    Constants.executionEnvironment === ExecutionEnvironment.StoreClient ||
    (Constants as any).appOwnership === 'expo'
  );
}

export const isExpoGo: boolean = detectExpoGo();

let announced = false;
/** One readable line instead of a stream of native-module warnings. */
export function announceExpoGoLimits(): void {
  if (!isExpoGo || announced) return;
  announced = true;
  console.log(
    '[Runtime] Running in Expo Go: push notifications, notification sounds and background location are off. Use a development build to test them.',
  );
}
