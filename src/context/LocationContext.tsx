import * as ExpoLocation from 'expo-location';
import {
  checkLocationPermission,
  getCurrentCoordinates,
  loadPersistedLocation,
  loadRecentLocations,
  persistLocation,
  reverseGeocode,
  saveRecentLocation,
  type Coordinates,
  type LocationAddress,
  type PermissionStatus,
  type RecentLocation,
} from '@/services/locationService';
import { addressService } from '@/services/addressService';
import { useAuthStore } from '@/store/authStore';
import React, {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import { AppState, type AppStateStatus } from 'react-native';

// ─── State ────────────────────────────────────────────────────────────────────

interface LocationState {
  permissionStatus: PermissionStatus;
  coordinates: Coordinates | null;
  address: LocationAddress | null;
  recentLocations: RecentLocation[];
  isFetchingGPS: boolean;
  isInitializing: boolean;
  // Kept for backward compatibility
  showMovedBanner: boolean;
  pendingCoordinates: Coordinates | null;
  pendingAddress: LocationAddress | null;
}

type LocationAction =
  | { type: 'BOOT_DONE'; permission: PermissionStatus; coordinates: Coordinates | null; address: LocationAddress | null; recents: RecentLocation[] }
  | { type: 'PERMISSION_UPDATED'; permission: PermissionStatus }
  | { type: 'SET_FETCHING_GPS'; isFetching: boolean }
  | { type: 'LOCATION_UPDATED'; coordinates: Coordinates; address: LocationAddress; recents: RecentLocation[] }
  | { type: 'RECENTS_UPDATED'; recents: RecentLocation[] }
  | { type: 'CLEAR_LOCATION' };

const INITIAL: LocationState = {
  permissionStatus: 'undetermined',
  coordinates: null,
  address: null,
  recentLocations: [],
  isFetchingGPS: false,
  isInitializing: true,
  showMovedBanner: false,
  pendingCoordinates: null,
  pendingAddress: null,
};

function reducer(state: LocationState, action: LocationAction): LocationState {
  switch (action.type) {
    case 'BOOT_DONE':
      return {
        ...state,
        isInitializing: false,
        permissionStatus: action.permission,
        coordinates: action.coordinates,
        address: action.address,
        recentLocations: action.recents,
      };
    case 'PERMISSION_UPDATED':
      return { ...state, permissionStatus: action.permission };
    case 'SET_FETCHING_GPS':
      return { ...state, isFetchingGPS: action.isFetching };
    case 'LOCATION_UPDATED':
      return {
        ...state,
        isFetchingGPS: false,
        coordinates: action.coordinates,
        address: action.address,
        recentLocations: action.recents,
        showMovedBanner: false,
        pendingCoordinates: null,
        pendingAddress: null,
      };
    case 'RECENTS_UPDATED':
      return { ...state, recentLocations: action.recents };
    case 'CLEAR_LOCATION':
      return { ...state, coordinates: null, address: null, recentLocations: [] };
    default:
      return state;
  }
}

// ─── Backend Sync Helper ──────────────────────────────────────────────────────

const ADDRESS_SYNC_MIN_MOVE_METERS = 50;
const ADDRESS_SYNC_MIN_INTERVAL_MS = 5 * 60 * 1000;
let addressSyncInFlight = false;
let lastAddressSyncAt = 0;

function metersBetween(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Keeps the backend default address in step with the device location — but
 * only writes when something actually changed (moved > 50 m or city/state/PIN
 * differ), at most once per 5 minutes, one request at a time. Previously every
 * foreground issued a PATCH even when nothing had changed.
 */
async function syncBackendDefaultAddress(coords: Coordinates, address: LocationAddress) {
  if (addressSyncInFlight) return;
  if (Date.now() - lastAddressSyncAt < ADDRESS_SYNC_MIN_INTERVAL_MS) return;
  addressSyncInFlight = true;
  try {
    const authUser = useAuthStore.getState().user;
    if (!authUser?.id) return;
    const defaultRes = await addressService.getDefaultAddress();
    if (!defaultRes.ok || !defaultRes.data) return;
    const saved: any = defaultRes.data;

    const next = {
      latitude: coords.latitude,
      longitude: coords.longitude,
      city: address.city || saved.city || undefined,
      state: address.state || saved.state || undefined,
      postalCode: address.postalCode || saved.postalCode || undefined,
    };

    const hasSavedCoords =
      typeof saved.latitude === 'number' && typeof saved.longitude === 'number';
    const moved = !hasSavedCoords || metersBetween(saved, coords) > ADDRESS_SYNC_MIN_MOVE_METERS;
    const fieldsChanged =
      (next.city ?? null) !== (saved.city ?? null) ||
      (next.state ?? null) !== (saved.state ?? null) ||
      (next.postalCode ?? null) !== (saved.postalCode ?? null);

    lastAddressSyncAt = Date.now();
    if (!moved && !fieldsChanged) return;

    await addressService.updateAddress(saved.id, next);
  } catch {
    // Ignore background sync errors silently
  } finally {
    addressSyncInFlight = false;
  }
}

// ─── Context value ────────────────────────────────────────────────────────────

interface LocationContextValue extends LocationState {
  requestLocationPermission: () => Promise<void>;
  refreshLocation: (force?: boolean) => Promise<void>;
  dismissMovedBanner: () => void;
  acceptMovedLocation: () => Promise<void>;
}

const LocationContext = createContext<LocationContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export const LocationProvider = memo(function LocationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const mountedRef = useRef(true);
  const lastFetchTimeRef = useRef<number>(0);
  const user = useAuthStore((s) => s.user);
  const isLoading = useAuthStore((s) => s.isLoading);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoading && !user && !state.isInitializing) {
      dispatch({ type: 'CLEAR_LOCATION' });
    }
  }, [user, isLoading, state.isInitializing]);

  // ── Core Automatic Refresh ────────────────────────────────────────────────
  const refreshLocation = useCallback(async (force = false) => {
    if (!mountedRef.current) return;
    const now = Date.now();
    // Throttle automatic refreshes to once every 15 seconds unless forced
    if (!force && now - lastFetchTimeRef.current < 15000) {
      return;
    }
    lastFetchTimeRef.current = now;

    dispatch({ type: 'SET_FETCHING_GPS', isFetching: true });

    try {
      const perm = await checkLocationPermission();
      if (!mountedRef.current) return;

      if (perm !== 'granted') {
        dispatch({ type: 'SET_FETCHING_GPS', isFetching: false });
        return;
      }

      const coords = await getCurrentCoordinates();
      if (!mountedRef.current) return;

      const geo = await reverseGeocode(coords);
      if (!mountedRef.current) return;

      await persistLocation(coords, geo);
      await saveRecentLocation(coords, geo);
      const updatedRecents = await loadRecentLocations();
      if (!mountedRef.current) return;

      dispatch({
        type: 'LOCATION_UPDATED',
        coordinates: coords,
        address: geo,
        recents: updatedRecents,
      });

      // Background sync default address for authenticated users
      syncBackendDefaultAddress(coords, geo);
    } catch {
      if (mountedRef.current) {
        dispatch({ type: 'SET_FETCHING_GPS', isFetching: false });
      }
    }
  }, []);

  // ── Boot sequence ────────────────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const [recents, permission, persisted] = await Promise.all([
        loadRecentLocations(),
        checkLocationPermission(),
        loadPersistedLocation(),
      ]);

      if (!mountedRef.current) return;

      dispatch({
        type: 'BOOT_DONE',
        permission,
        coordinates: persisted?.coordinates ?? null,
        address: persisted?.address ?? null,
        recents,
      });

      if (permission === 'granted') {
        // Automatically fetch and update live location immediately on launch
        await refreshLocation(true);
      }
    })();
  }, [refreshLocation]);

  // ── AppState Listener (Silent Auto-Update on Foreground) ───────────────────
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        refreshLocation(false);
      }
    };
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [refreshLocation]);

  // ── Mandatory Permission Prompt ──────────────────────────────────────────
  const requestLocationPermission = useCallback(async () => {
    try {
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
      const perm: PermissionStatus = status === 'granted' ? 'granted' : 'denied';
      if (!mountedRef.current) return;
      dispatch({ type: 'PERMISSION_UPDATED', permission: perm });

      if (perm === 'granted') {
        await refreshLocation(true);
      }
    } catch {
      // Permission request failed
    }
  }, [refreshLocation]);

  // Backwards compatibility stubs
  const dismissMovedBanner = useCallback(() => {}, []);
  const acceptMovedLocation = useCallback(async () => {
    await refreshLocation(true);
  }, [refreshLocation]);

  const value = useMemo<LocationContextValue>(
    () => ({
      ...state,
      requestLocationPermission,
      refreshLocation,
      dismissMovedBanner,
      acceptMovedLocation,
    }),
    [state, requestLocationPermission, refreshLocation, dismissMovedBanner, acceptMovedLocation]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
});

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useLocation(): LocationContextValue {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be used within <LocationProvider>');
  return ctx;
}
