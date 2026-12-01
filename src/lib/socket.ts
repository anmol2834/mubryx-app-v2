import { Platform } from 'react-native';
import {
  RealtimeClient,
  type RealtimeSocket,
  type ResyncReason,
  type SocketConnectionState,
  type SocketDiagnostics,
} from './realtime-client';
import { refreshAccessToken } from '@/services/apiClient';

export type { RealtimeSocket, ResyncReason, SocketConnectionState, SocketDiagnostics };

type AuthTokenGetter = () => string | null | undefined;
let authTokenGetter: AuthTokenGetter | null = null;

export function setSocketAuthTokenGetter(getter: AuthTokenGetter | null) {
  authTokenGetter = getter;
}

const DEFAULT_PRODUCTION_URL = 'https://api.mubryx.com';

const getBaseUrl = (): string => {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location) {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://127.0.0.1:3000';
    }
  }
  if (process.env.EXPO_PUBLIC_API_URL) {
    const raw = process.env.EXPO_PUBLIC_API_URL.trim().replace(/^["']|["']$/g, '').replace(/\/$/, '');
    if (
      !__DEV__ &&
      (raw.includes('10.') ||
        raw.includes('172.') ||
        raw.includes('localhost') ||
        raw.includes('192.168.') ||
        raw.includes('127.0.0.1'))
    ) {
      return DEFAULT_PRODUCTION_URL;
    }
    try {
      const origin = new URL(raw).origin;
      return origin.startsWith('http://api.mubryx.com')
        ? origin.replace('http://api.mubryx.com', 'https://api.mubryx.com')
        : origin;
    } catch {
      return raw.replace(/\/api\/v1$/, '').replace(/\/api$/, '');
    }
  }
  return __DEV__
    ? (Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000')
    : DEFAULT_PRODUCTION_URL;
};

const client = new RealtimeClient({
  url: getBaseUrl(),
  appType: 'CUSTOMER',
  tag: 'Socket:Customer',
  getToken: () => {
    try {
      return authTokenGetter ? authTokenGetter() || null : null;
    } catch {
      return null;
    }
  },
  refreshToken: () => refreshAccessToken(),
});

/**
 * Customer realtime manager (backwards-compatible API).
 * `connect()` / `getSocket()` return a STABLE handle: listeners registered on
 * it survive reconnects, token refreshes and logout→login.
 */
export const socketManager = {
  connect: (): RealtimeSocket => client.connect(),
  getSocket: (): RealtimeSocket => client.getSocket(),
  disconnect: () => client.disconnect(),
  destroy: () => client.disconnect(),
  notifyTokenChanged: () => client.notifyTokenChanged(),
  joinBooking: (bookingId: string) => client.joinBooking(bookingId),
  ensureBooking: (bookingId: string) => client.ensureBooking(bookingId),
  leaveBooking: (bookingId: string, force?: boolean) => client.leaveBooking(bookingId, force),
  requestSync: () => client.requestSync(),
  resync: (reason?: ResyncReason) => client.resync(reason),
  onResync: (l: (reason: ResyncReason) => void) => client.onResync(l),
  onSync: (l: (serverTime: string) => void) => client.onSync(l),
  onStateChange: (l: (s: SocketConnectionState, d: SocketDiagnostics) => void) =>
    client.onStateChange(l),
  getDiagnostics: () => client.getDiagnostics(),
  handleAppStateChange: (s: any) => client.handleAppStateChange(s),
  /** Typed subscription helper returning an unsubscribe callback. */
  on<T = any>(event: string, handler: (data: T) => void): () => void {
    const socket = client.connect();
    socket.on(event, handler as any);
    return () => {
      socket.off(event, handler as any);
    };
  },
};
