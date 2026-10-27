import { io, Socket } from 'socket.io-client';
import { AppState, AppStateStatus, Platform } from 'react-native';

type AuthTokenGetter = () => string | null | undefined;
let authTokenGetter: AuthTokenGetter | null = null;

export function setSocketAuthTokenGetter(getter: AuthTokenGetter | null) {
  authTokenGetter = getter;
}

function getSocketAuthToken(): string | null {
  try {
    return authTokenGetter ? authTokenGetter() || null : null;
  } catch {
    return null;
  }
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
    const raw = process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
    if (!__DEV__ && (raw.includes('10.') || raw.includes('localhost') || raw.includes('192.168.'))) {
      return DEFAULT_PRODUCTION_URL;
    }
    try {
      const url = new URL(raw);
      return url.origin;
    } catch {
      return raw.replace(/\/api\/v1$/, '').replace(/\/api$/, '');
    }
  }
  return Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
};

const SOCKET_URL = getBaseUrl();

export type SocketConnectionState =
  | 'IDLE'
  | 'CONNECTING'
  | 'AUTHENTICATING'
  | 'CONNECTED'
  | 'RECONNECTING'
  | 'DISCONNECTED'
  | 'BACKGROUND'
  | 'AUTH_EXPIRED'
  | 'ERROR';

export interface SocketDiagnostics {
  state: SocketConnectionState;
  socketId: string | null;
  connected: boolean;
  transport: string | null;
  lastConnectedAt: number | null;
  lastDisconnectedAt: number | null;
  lastDisconnectReason: string | null;
  reconnectAttempts: number;
  activeBookingRooms: string[];
  appState: AppStateStatus;
}

type StateChangeListener = (state: SocketConnectionState, diagnostics: SocketDiagnostics) => void;
type SyncListener = (serverTime: string) => void;

class SocketManager {
  private socket: Socket | null = null;
  private state: SocketConnectionState = 'IDLE';
  private joinedBookingRooms = new Set<string>();

  private lastConnectedAt: number | null = null;
  private lastDisconnectedAt: number | null = null;
  private lastDisconnectReason: string | null = null;
  private reconnectAttempts = 0;
  private currentAppState: AppStateStatus = AppState.currentState || 'active';
  private isAppBackgrounded = false;

  private stateChangeListeners = new Set<StateChangeListener>();
  private syncListeners = new Set<SyncListener>();
  private appStateSubscription: any = null;

  constructor() {
    this.initLifecycle();
  }

  private initLifecycle() {
    try {
      this.appStateSubscription = AppState.addEventListener('change', (nextState) => {
        this.handleAppStateChange(nextState);
      });
    } catch (err) {
      console.warn('[SocketManager] Could not attach AppState listener:', err);
    }
  }

  private setState(newState: SocketConnectionState) {
    if (this.state === newState) return;
    this.state = newState;
    const diag = this.getDiagnostics();
    this.stateChangeListeners.forEach((listener) => {
      try {
        listener(newState, diag);
      } catch (err) {
        console.warn('[SocketManager] State listener error:', err);
      }
    });
  }

  public getDiagnostics(): SocketDiagnostics {
    return {
      state: this.state,
      socketId: this.socket?.id || null,
      connected: Boolean(this.socket?.connected),
      transport: (this.socket as any)?.io?.engine?.transport?.name || null,
      lastConnectedAt: this.lastConnectedAt,
      lastDisconnectedAt: this.lastDisconnectedAt,
      lastDisconnectReason: this.lastDisconnectReason,
      reconnectAttempts: this.reconnectAttempts,
      activeBookingRooms: Array.from(this.joinedBookingRooms),
      appState: this.currentAppState,
    };
  }

  public onStateChange(listener: StateChangeListener): () => void {
    this.stateChangeListeners.add(listener);
    listener(this.state, this.getDiagnostics());
    return () => {
      this.stateChangeListeners.delete(listener);
    };
  }

  public onSync(listener: SyncListener): () => void {
    this.syncListeners.add(listener);
    return () => {
      this.syncListeners.delete(listener);
    };
  }

  private notifySync(serverTime: string) {
    this.syncListeners.forEach((listener) => {
      try {
        listener(serverTime);
      } catch (err) {
        console.warn('[SocketManager] Sync listener error:', err);
      }
    });
  }

  public handleAppStateChange(nextState: AppStateStatus) {
    this.currentAppState = nextState;
    const isNowBackground = nextState.match(/inactive|background/) !== null;

    if (isNowBackground) {
      this.isAppBackgrounded = true;
      if (this.state === 'CONNECTED') {
        this.setState('BACKGROUND');
      }
      console.log('[Socket] App entered background; real-time socket paused from aggressive loops');
      return;
    }

    // App is now ACTIVE / FOREGROUND
    this.isAppBackgrounded = false;
    console.log('[Socket] App returned to active foreground');

    const token = getSocketAuthToken();
    if (!token) return;

    if (!this.socket || !this.socket.connected) {
      console.log('[Socket] Re-establishing real-time connection on foreground resume...');
      this.connect();
    } else {
      // Socket is already connected; trigger sync & room verification
      this.setState('CONNECTED');
      this.resubscribeRooms();
      this.requestSync();
    }
  }

  connect(): Socket | null {
    const token = getSocketAuthToken();

    if (!token) {
      if (this.socket) {
        this.socket.disconnect();
        this.socket = null;
      }
      this.setState('IDLE');
      return null;
    }

    if (this.socket) {
      const currentToken = (this.socket.auth as any)?.token;
      if (currentToken !== token) {
        // Token refreshed or changed: update auth payload and reconnect safely
        this.socket.auth = { token };
        this.setState('AUTHENTICATING');
        this.socket.disconnect();
        this.socket.connect();
        return this.socket;
      }

      if (this.socket.connected) {
        this.setState('CONNECTED');
        return this.socket;
      }

      if (!this.socket.connected && this.state !== 'CONNECTING' && this.state !== 'RECONNECTING') {
        this.setState('CONNECTING');
        this.socket.connect();
      }
      return this.socket;
    }

    this.setState('CONNECTING');

    // Initialize single authoritative Socket.IO instance
    // Note: React Native / OkHttp prefers pure 'websocket' transport to avoid
    // polling-to-websocket upgrade abort errors (transport error).
    this.socket = io(SOCKET_URL, {
      auth: { token, appType: 'CUSTOMER' },
      query: { appType: 'CUSTOMER' },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
      randomizationFactor: 0.5,
      timeout: 20000,
      autoConnect: true,
    });

    this.socket.on('connect', () => {
      this.lastConnectedAt = Date.now();
      this.reconnectAttempts = 0;
      this.setState('CONNECTED');

      const transport = (this.socket as any)?.io?.engine?.transport?.name || 'websocket';
      console.log(`[Socket] Customer Connected: socketId=${this.socket?.id} transport=${transport}`);

      // 1. Re-join all active rooms upon connection/reconnection
      this.resubscribeRooms();

      // 2. Request authoritative server sync
      this.requestSync();
    });

    this.socket.on('disconnect', (reason) => {
      this.lastDisconnectedAt = Date.now();
      this.lastDisconnectReason = String(reason);

      if (this.isAppBackgrounded) {
        this.setState('BACKGROUND');
      } else {
        this.setState('DISCONNECTED');
      }

      console.log(`[Socket] Customer Disconnected: reason=${reason}`);
    });

    this.socket.on('connect_error', (error: any) => {
      this.reconnectAttempts += 1;
      const msg = error?.message || 'Unknown connect error';

      if (msg.includes('Unauthorized') || msg.includes('token') || msg.includes('jwt')) {
        this.setState('AUTH_EXPIRED');
        console.log('[Socket] Socket authentication expired or unhydrated, awaiting token refresh');
        return;
      }

      this.setState(this.reconnectAttempts > 1 ? 'RECONNECTING' : 'ERROR');
      console.log(`[Socket] Customer Connection Attempt ${this.reconnectAttempts} Error: ${msg}`);
    });

    return this.socket;
  }

  private resubscribeRooms() {
    if (!this.socket || !this.socket.connected) return;
    this.joinedBookingRooms.forEach((bookingId) => {
      this.socket?.emit('booking:join', { bookingId });
      console.log('[Socket] Restored room subscription for booking:', bookingId);
    });
  }

  public requestSync() {
    if (!this.socket || !this.socket.connected) return;

    this.socket.emit('client:sync', { lastSyncedAt: this.lastConnectedAt ? new Date(this.lastConnectedAt).toISOString() : undefined }, (response: any) => {
      const serverTime = response?.serverTime || new Date().toISOString();
      this.notifySync(serverTime);
    });
  }

  joinBooking(bookingId: string) {
    if (!bookingId) return;
    const isNew = !this.joinedBookingRooms.has(bookingId);
    this.joinedBookingRooms.add(bookingId);

    const socket = this.connect();
    if (socket && socket.connected && isNew) {
      socket.emit('booking:join', { bookingId });
      console.log('[Socket] Emitted booking:join for', bookingId);
    }
  }

  leaveBooking(bookingId: string) {
    if (!bookingId) return;
    this.joinedBookingRooms.delete(bookingId);

    if (this.socket && this.socket.connected) {
      this.socket.emit('booking:leave', { bookingId });
      console.log('[Socket] Emitted booking:leave for', bookingId);
    }
  }

  /**
   * Typed subscription helper that returns an unsubscribe cleanup callback.
   * Prevents listener leaks in React component lifecycles.
   */
  on<T = any>(event: string, handler: (data: T) => void): () => void {
    const socket = this.connect();
    if (!socket) return () => {};

    socket.on(event, handler as any);
    return () => {
      socket.off(event, handler as any);
    };
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.joinedBookingRooms.clear();
    this.setState('IDLE');
    console.log('[Socket] Socket session disconnected and cleared');
  }

  destroy() {
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
    this.disconnect();
    this.stateChangeListeners.clear();
    this.syncListeners.clear();
  }
}

export const socketManager = new SocketManager();
