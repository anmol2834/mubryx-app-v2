/**
 * Mubryx Realtime Client — resilient Socket.IO connection layer.
 *
 * Shared design for the customer app and the technician dashboard (keep the
 * two copies identical). Patterns borrowed from large realtime apps
 * (chat / ride-hailing / food delivery):
 *
 *  1. Stable handle. `connect()` ALWAYS returns the same facade, even before
 *     login or while offline. Listeners live in a registry that is re-bound
 *     to every underlying socket, so a screen that mounted early, a token
 *     refresh, a logout/login or a brand-new socket can never "lose" its
 *     listeners (the old cause of "only an app restart fixes it").
 *  2. Never give up. Infinite reconnect with exponential backoff + jitter,
 *     plus a supervisor that revives the socket in the cases socket.io itself
 *     stops retrying (server-side kick, handshake refusal).
 *  3. Auth-aware. Handshake errors carry a code: AUTH_* → refresh token and
 *     reconnect; TRANSIENT → just retry. The handshake always reads the
 *     latest token (auth callback), so refreshes need no reconnect dance.
 *  4. Zombie detection. App-level heartbeat with ack timeout; two misses
 *     force a fresh transport (half-open TCP after Wi-Fi↔4G switches).
 *  5. Gap-free state. Short drops are resumed by Socket.IO connection-state
 *     recovery (server replays missed packets). Anything longer, every
 *     foreground after a pause, and every degraded period triggers a
 *     `resync` so the app refetches authoritative REST state — the UI is
 *     correct even if a packet was lost.
 *  6. Degraded mode. While disconnected, `resync('poll')` fires every 15s so
 *     screens keep refreshing over HTTP until the socket is back.
 *  7. Exactly-once handling. Every server envelope has an eventId; replayed
 *     or duplicated packets are dropped before reaching the app.
 */
import { io, Socket } from 'socket.io-client';
import { AppState, AppStateStatus } from 'react-native';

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

export type ResyncReason = 'reconnect' | 'foreground' | 'poll' | 'manual';

export interface SocketDiagnostics {
  state: SocketConnectionState;
  socketId: string | null;
  connected: boolean;
  recovered: boolean;
  transport: string | null;
  lastConnectedAt: number | null;
  lastDisconnectedAt: number | null;
  lastDisconnectReason: string | null;
  reconnectAttempts: number;
  activeBookingRooms: string[];
  appState: AppStateStatus;
}

export interface RealtimeConfig {
  url: string;
  appType: 'CUSTOMER' | 'TECHNICIAN';
  getToken: () => string | null | undefined;
  /** Refreshes the access token; resolves the new token or null. */
  refreshToken?: () => Promise<string | null>;
  tag?: string;
}

type Handler = (...args: any[]) => void;
type StateListener = (state: SocketConnectionState, diag: SocketDiagnostics) => void;

export interface RealtimeSocket {
  on(event: string, handler: Handler): RealtimeSocket;
  off(event: string, handler?: Handler): RealtimeSocket;
  emit(event: string, ...args: any[]): RealtimeSocket;
  readonly connected: boolean;
  readonly id: string | undefined;
}

const SUPERVISOR_INTERVAL_MS = 5000;
const HEARTBEAT_INTERVAL_MS = 25000;
const HEARTBEAT_TIMEOUT_MS = 10000;
const DEGRADED_AFTER_MS = 8000;
const POLL_RESYNC_EVERY_MS = 15000;
const FOREGROUND_RESYNC_AFTER_MS = 10000;
const MAX_BACKOFF_MS = 15000;
const MIN_REFRESH_GAP_MS = 30000;
const SEEN_EVENT_LIMIT = 500;

/** Events the client handles itself; never treated as app traffic. */
const LIFECYCLE_EVENTS = new Set(['connect', 'disconnect', 'connect_error']);

export class RealtimeClient {
  private socket: Socket | null = null;
  private stopped = true;
  private state: SocketConnectionState = 'IDLE';

  private readonly listeners = new Map<string, Set<Handler>>();
  private readonly stateListeners = new Set<StateListener>();
  private readonly resyncListeners = new Set<(reason: ResyncReason) => void>();
  private readonly syncListeners = new Set<(serverTime: string) => void>();

  private readonly bookingRooms = new Map<string, number>();
  private readonly seenEventIds = new Set<string>();
  private readonly seenOrder: string[] = [];

  private hasConnectedBefore = false;
  private lastRecovered = false;
  private lastConnectedAt: number | null = null;
  private lastDisconnectedAt: number | null = null;
  private lastDisconnectReason: string | null = null;
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private supervisorTimer: ReturnType<typeof setInterval> | null = null;
  private lastHeartbeatAt = 0;
  private heartbeatMisses = 0;
  private lastPollResyncAt = 0;
  private lastSyncAt = 0;
  private lastRefreshAt = 0;
  private refreshInFlight: Promise<string | null> | null = null;

  private appState: AppStateStatus = (AppState.currentState as AppStateStatus) || 'active';
  /** When connect() was first called after a stop (degraded polling before any connection). */
  private startedAt: number | null = null;
  private backgroundedAt: number | null = null;

  readonly facade: RealtimeSocket;

  constructor(private readonly cfg: RealtimeConfig) {
    const self = this;
    this.facade = {
      on(event, handler) {
        self.addListener(event, handler);
        return self.facade;
      },
      off(event, handler) {
        self.removeListener(event, handler);
        return self.facade;
      },
      emit(event, ...args) {
        self.socket?.emit(event, ...args);
        return self.facade;
      },
      get connected() {
        return Boolean(self.socket?.connected);
      },
      get id() {
        return self.socket?.id;
      },
    };

    try {
      AppState.addEventListener('change', (next) => this.handleAppStateChange(next));
    } catch {
      // non-RN environment
    }
  }

  private log(...args: any[]) {
    if (__DEV__) console.log(`[${this.cfg.tag || 'Realtime'}]`, ...args);
  }

  // ─── Public API ──────────────────────────────────────────────────────────

  /** Starts (or keeps) the connection and returns the stable socket handle. */
  connect(): RealtimeSocket {
    if (this.stopped) this.startedAt = Date.now();
    this.stopped = false;
    this.startSupervisor();
    this.ensureSocket();
    return this.facade;
  }

  /** The stable handle (same object as connect() returns). */
  getSocket(): RealtimeSocket {
    return this.facade;
  }

  /** Logout: closes the connection; registered listeners are kept for the next login. */
  disconnect(): void {
    this.stopped = true;
    this.clearReconnectTimer();
    this.stopSupervisor();
    if (this.socket) {
      const s = this.socket;
      this.socket = null;
      s.removeAllListeners();
      s.offAny();
      s.disconnect();
    }
    this.bookingRooms.clear();
    this.seenEventIds.clear();
    this.seenOrder.length = 0;
    this.hasConnectedBefore = false;
    this.setState('IDLE');
  }

  /** Call after the access token changed (refresh/login). */
  notifyTokenChanged(): void {
    if (this.stopped) {
      this.connect();
      return;
    }
    this.ensureSocket();
    if (this.socket && !this.socket.connected) {
      this.clearReconnectTimer();
      this.socket.connect();
    }
  }

  joinBooking(bookingId: string): void {
    if (!bookingId) return;
    const count = this.bookingRooms.get(bookingId) || 0;
    this.bookingRooms.set(bookingId, count + 1);
    this.connect();
    if (count === 0 && this.socket?.connected) {
      this.socket.emit('booking:join', { bookingId });
    }
  }

  /** Idempotently ensures the socket is subscribed to a booking room without inflating refcounts. */
  ensureBooking(bookingId: string): void {
    if (!bookingId) return;
    const count = this.bookingRooms.get(bookingId) || 0;
    if (count > 0) return;
    this.bookingRooms.set(bookingId, 1);
    this.connect();
    if (this.socket?.connected) {
      this.socket.emit('booking:join', { bookingId });
    }
  }

  leaveBooking(bookingId: string, force = false): void {
    if (!bookingId) return;
    const count = this.bookingRooms.get(bookingId) || 0;
    if (force || count <= 1) {
      this.bookingRooms.delete(bookingId);
      if (this.socket?.connected && count > 0) {
        this.socket.emit('booking:leave', { bookingId });
      }
    } else {
      this.bookingRooms.set(bookingId, count - 1);
    }
  }

  /** Server sync: re-heals rooms and confirms the session; fires onSync listeners. */
  requestSync(): void {
    const s = this.socket;
    if (!s?.connected) return;
    this.lastSyncAt = Date.now();
    s.timeout(HEARTBEAT_TIMEOUT_MS).emit(
      'client:sync',
      {
        lastSyncedAt: this.lastConnectedAt ? new Date(this.lastConnectedAt).toISOString() : undefined,
        bookingIds: Array.from(this.bookingRooms.keys()),
      },
      (err: any, response: any) => {
        if (err) return;
        const serverTime = response?.serverTime || new Date().toISOString();
        this.syncListeners.forEach((l) => this.safe(() => l(serverTime)));
      },
    );
  }

  /** Ask every subscriber to refetch authoritative state now. */
  resync(reason: ResyncReason = 'manual'): void {
    this.log('resync:', reason);
    this.resyncListeners.forEach((l) => this.safe(() => l(reason)));
  }

  onResync(listener: (reason: ResyncReason) => void): () => void {
    this.resyncListeners.add(listener);
    return () => this.resyncListeners.delete(listener);
  }

  onSync(listener: (serverTime: string) => void): () => void {
    this.syncListeners.add(listener);
    return () => this.syncListeners.delete(listener);
  }

  onStateChange(listener: StateListener): () => void {
    this.stateListeners.add(listener);
    this.safe(() => listener(this.state, this.getDiagnostics()));
    return () => this.stateListeners.delete(listener);
  }

  getDiagnostics(): SocketDiagnostics {
    return {
      state: this.state,
      socketId: this.socket?.id || null,
      connected: Boolean(this.socket?.connected),
      recovered: this.lastRecovered,
      transport: (this.socket as any)?.io?.engine?.transport?.name || null,
      lastConnectedAt: this.lastConnectedAt,
      lastDisconnectedAt: this.lastDisconnectedAt,
      lastDisconnectReason: this.lastDisconnectReason,
      reconnectAttempts: this.reconnectAttempts,
      activeBookingRooms: Array.from(this.bookingRooms.keys()),
      appState: this.appState,
    };
  }

  handleAppStateChange(next: AppStateStatus): void {
    const prev = this.appState;
    if (next === prev) return;
    this.appState = next;
    if (next !== 'active') {
      if (prev === 'active') this.backgroundedAt = Date.now();
      if (this.state === 'CONNECTED') this.setState('BACKGROUND');
      return;
    }

    // Foreground
    const now = Date.now();
    const pausedFor = this.backgroundedAt ? now - this.backgroundedAt : 0;
    this.backgroundedAt = null;
    if (this.stopped || !this.cfg.getToken()) return;

    this.ensureSocket();
    if (this.socket?.connected) {
      this.setState('CONNECTED');
      // Avoid spamming client:sync on sub-second Android focus flickers (modals/alarms).
      if (pausedFor >= 1500 && now - this.lastSyncAt >= 5000) {
        this.requestSync();
        this.sendHeartbeat();
      }
    } else if (this.socket) {
      // Retry immediately instead of waiting for the backoff timer.
      this.clearReconnectTimer();
      this.reconnectAttempts = 0;
      this.socket.connect();
    }
    if (pausedFor > FOREGROUND_RESYNC_AFTER_MS) {
      this.resync('foreground');
    }
  }

  // ─── Listener registry ───────────────────────────────────────────────────

  private addListener(event: string, handler: Handler) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(handler);
  }

  private removeListener(event: string, handler?: Handler) {
    if (!handler) {
      this.listeners.delete(event);
      return;
    }
    const set = this.listeners.get(event);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) this.listeners.delete(event);
  }

  private dispatch(event: string, args: any[]) {
    const set = this.listeners.get(event);
    if (!set || set.size === 0) return;
    Array.from(set).forEach((h) => this.safe(() => h(...args)));
  }

  private isDuplicate(payload: any): boolean {
    const id = payload && typeof payload === 'object' ? payload.eventId : undefined;
    if (!id || typeof id !== 'string') return false;
    if (this.seenEventIds.has(id)) return true;
    this.seenEventIds.add(id);
    this.seenOrder.push(id);
    if (this.seenOrder.length > SEEN_EVENT_LIMIT) {
      const old = this.seenOrder.shift();
      if (old) this.seenEventIds.delete(old);
    }
    return false;
  }

  // ─── Socket lifecycle ────────────────────────────────────────────────────

  private ensureSocket() {
    if (this.stopped || this.socket) return;
    if (!this.cfg.getToken()) {
      this.setState('IDLE');
      return;
    }
    this.createSocket();
  }

  private createSocket() {
    const appType = this.cfg.appType;
    const s = io(this.cfg.url, {
      autoConnect: false,
      // RN/OkHttp prefers websocket first; polling stays as a fallback for
      // networks that block websockets.
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
      randomizationFactor: 0.5,
      timeout: 20000,
      // Called on EVERY handshake → always the freshest token.
      auth: (cb: (data: object) => void) => cb({ token: this.cfg.getToken() || '', appType }),
      query: { appType },
    });
    this.socket = s;

    s.on('connect', () => this.onConnect(s));
    s.on('disconnect', (reason) => this.onDisconnect(s, String(reason)));
    s.on('connect_error', (err: any) => this.onConnectError(s, err));
    s.io.on('reconnect_attempt', (n: number) => {
      this.reconnectAttempts = n;
      if (this.state !== 'BACKGROUND') this.setState('RECONNECTING');
    });
    s.onAny((event: string, ...args: any[]) => {
      if (LIFECYCLE_EVENTS.has(event)) return;
      if (this.isDuplicate(args[0])) return;
      this.dispatch(event, args);
    });

    this.setState('CONNECTING');
    s.connect();
  }

  private onConnect(s: Socket) {
    if (s !== this.socket) return;
    const recovered = Boolean((s as any).recovered);
    this.lastRecovered = recovered;
    this.lastConnectedAt = Date.now();
    this.reconnectAttempts = 0;
    this.heartbeatMisses = 0;
    this.lastHeartbeatAt = Date.now();
    this.clearReconnectTimer();
    this.setState(this.appState === 'active' ? 'CONNECTED' : 'BACKGROUND');
    this.log(`connected id=${s.id} recovered=${recovered}`);

    // Re-heal rooms (server re-authorises each booking room).
    this.requestSync();
    if (!recovered) {
      Array.from(this.bookingRooms.keys()).forEach((bookingId) => s.emit('booking:join', { bookingId }));
    }

    // Missed packets were replayed if recovered; otherwise refetch state.
    if (this.hasConnectedBefore && !recovered) {
      this.resync('reconnect');
    }
    this.hasConnectedBefore = true;
    this.dispatch('connect', []);
  }

  private onDisconnect(s: Socket, reason: string) {
    if (s !== this.socket) return;
    this.lastDisconnectedAt = Date.now();
    this.lastDisconnectReason = reason;
    this.setState(this.appState === 'active' ? 'DISCONNECTED' : 'BACKGROUND');
    this.log('disconnected:', reason);
    this.dispatch('disconnect', [reason]);

    // socket.io does not retry after a server-side kick — we do.
    if (reason === 'io server disconnect' && !this.stopped) {
      this.scheduleReconnect();
    }
  }

  private onConnectError(s: Socket, err: any) {
    if (s !== this.socket) return;
    const code: string = err?.data?.code || '';
    const message: string = err?.message || '';
    const isAuth =
      code.startsWith('AUTH_') || (!code && /unauthori[sz]ed|token|jwt|session/i.test(message));
    this.log('connect_error:', code || message);
    this.dispatch('connect_error', [err]);

    if (isAuth) {
      this.setState('AUTH_EXPIRED');
      void this.refreshAndReconnect(s);
      return;
    }

    this.setState(this.reconnectAttempts > 0 ? 'RECONNECTING' : 'ERROR');
    // A middleware refusal leaves the socket inactive → socket.io stops.
    if (!s.active) this.scheduleReconnect();
  }

  private async refreshAndReconnect(s: Socket) {
    if (!this.cfg.getToken()) return; // logged out: nothing to do
    if (Date.now() - this.lastRefreshAt < MIN_REFRESH_GAP_MS) {
      // Refreshed very recently and still rejected — back off and retry.
      this.scheduleReconnect();
      return;
    }
    if (!this.refreshInFlight) {
      this.lastRefreshAt = Date.now();
      const run = this.cfg.refreshToken ? this.cfg.refreshToken() : Promise.resolve(null);
      this.refreshInFlight = run
        .catch(() => null)
        .finally(() => {
          this.refreshInFlight = null;
        });
    }
    const token = await this.refreshInFlight;
    if (this.stopped || s !== this.socket) return;
    if (token) {
      this.clearReconnectTimer();
      s.connect();
    } else if (this.cfg.getToken()) {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.stopped || this.reconnectTimer) return;
    const attempt = Math.min(this.reconnectAttempts++, 6);
    const base = Math.min(1000 * 2 ** attempt, MAX_BACKOFF_MS);
    const delay = base / 2 + Math.random() * (base / 2);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.stopped) return;
      this.ensureSocket();
      if (this.socket && !this.socket.connected) {
        this.setState('RECONNECTING');
        this.socket.connect();
      }
    }, delay);
  }

  private clearReconnectTimer() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  // ─── Supervisor: revival, heartbeat, degraded polling ────────────────────

  private startSupervisor() {
    if (this.supervisorTimer) return;
    this.supervisorTimer = setInterval(() => this.supervise(), SUPERVISOR_INTERVAL_MS);
  }

  private stopSupervisor() {
    if (this.supervisorTimer) {
      clearInterval(this.supervisorTimer);
      this.supervisorTimer = null;
    }
  }

  private supervise() {
    if (this.stopped || this.appState !== 'active') return;

    if (!this.socket) {
      this.ensureSocket();
      return;
    }

    const s = this.socket;
    if (s.connected) {
      if (Date.now() - this.lastHeartbeatAt >= HEARTBEAT_INTERVAL_MS) this.sendHeartbeat();
      return;
    }

    // Not connected: make sure something is retrying.
    if (!s.active && !this.reconnectTimer) this.scheduleReconnect();

    // Degraded mode: keep the UI fresh over HTTP until the socket is back —
    // also when it has not connected even once yet (server down at app start).
    const downSince = this.hasConnectedBefore ? this.lastDisconnectedAt : this.startedAt;
    const downFor = downSince ? Date.now() - downSince : 0;
    if (
      downFor > DEGRADED_AFTER_MS &&
      Date.now() - this.lastPollResyncAt > POLL_RESYNC_EVERY_MS
    ) {
      this.lastPollResyncAt = Date.now();
      this.resync('poll');
    }
  }

  private sendHeartbeat() {
    const s = this.socket;
    if (!s?.connected) return;
    this.lastHeartbeatAt = Date.now();
    s.timeout(HEARTBEAT_TIMEOUT_MS).emit('ping', {}, (err: any) => {
      if (s !== this.socket) return;
      if (!err) {
        this.heartbeatMisses = 0;
        return;
      }
      this.heartbeatMisses += 1;
      this.log('heartbeat missed', this.heartbeatMisses);
      if (this.heartbeatMisses >= 2) {
        this.heartbeatMisses = 0;
        // Half-open connection: drop the transport. socket.io reconnects and
        // the server resumes the session (connection-state recovery).
        try {
          (s as any).io?.engine?.close();
        } catch {
          s.disconnect();
          s.connect();
        }
      }
    });
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────

  private setState(next: SocketConnectionState) {
    if (this.state === next) return;
    this.state = next;
    const diag = this.getDiagnostics();
    this.stateListeners.forEach((l) => this.safe(() => l(next, diag)));
  }

  private safe(fn: () => void) {
    try {
      fn();
    } catch (err) {
      if (__DEV__) console.warn(`[${this.cfg.tag || 'Realtime'}] listener error:`, err);
    }
  }
}
