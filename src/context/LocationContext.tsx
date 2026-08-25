import * as ExpoLocation from 'expo-location';
import {
  checkLocationPermission,
  getCurrentCoordinates,
  isSignificantLocationChange,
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

// ─── State ────────────────────────────────────────────────────────────────────

interface LocationState {
  permissionStatus: PermissionStatus;
  coordinates: Coordinates | null;
  address: LocationAddress | null;
  recentLocations: RecentLocation[];
  isFetchingGPS: boolean;
  isInitializing: boolean;
  showMovedBanner: boolean;
  pendingCoordinates: Coordinates | null;
  pendingAddress: LocationAddress | null;
}

type LocationAction =
  | { type: 'BOOT_DONE'; permission: PermissionStatus; coordinates: Coordinates | null; address: LocationAddress | null; recents: RecentLocation[] }
  | { type: 'PERMISSION_UPDATED'; permission: PermissionStatus }
  | { type: 'GPS_SILENT_UPDATE'; coordinates: Coordinates; address: LocationAddress; recents: RecentLocation[] }
  | { type: 'GPS_MOVED'; coordinates: Coordinates; address: LocationAddress }
  | { type: 'LOCATION_CONFIRMED'; coordinates: Coordinates; address: LocationAddress }
  | { type: 'RECENTS_UPDATED'; recents: RecentLocation[] }
  | { type: 'ACCEPT_MOVED'; coordinates: Coordinates; address: LocationAddress; recents: RecentLocation[] }
  | { type: 'DISMISS_MOVED' }
  | { type: 'FETCHING_GPS' }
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
    case 'FETCHING_GPS':
      return { ...state, isFetchingGPS: true };
    case 'GPS_SILENT_UPDATE':
      return {
        ...state,
        isFetchingGPS: false,
        coordinates: action.coordinates,
        address: action.address,
        recentLocations: action.recents,
      };
    case 'GPS_MOVED':
      return {
        ...state,
        isFetchingGPS: false,
        showMovedBanner: true,
        pendingCoordinates: action.coordinates,
        pendingAddress: action.address,
      };
    case 'LOCATION_CONFIRMED':
      return {
        ...state,
        coordinates: action.coordinates,
        address: action.address,
        showMovedBanner: false,
        pendingCoordinates: null,
        pendingAddress: null,
        isFetchingGPS: false,
      };
    case 'RECENTS_UPDATED':
      return { ...state, recentLocations: action.recents };
    case 'ACCEPT_MOVED':
      return {
        ...state,
        coordinates: action.coordinates,
        address: action.address,
        recentLocations: action.recents,
        showMovedBanner: false,
        pendingCoordinates: null,
        pendingAddress: null,
      };
    case 'DISMISS_MOVED':
      return { ...state, showMovedBanner: false, pendingCoordinates: null, pendingAddress: null };
    case 'CLEAR_LOCATION':
      return { ...state, coordinates: null, address: null, recentLocations: [] };
    default:
      return state;
  }
}

// ─── Context value ────────────────────────────────────────────────────────────

interface LocationContextValue extends LocationState {
  requestLocationPermission: () => Promise<void>;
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

      if (permission !== 'granted') return;

      try {
        dispatch({ type: 'FETCHING_GPS' });
        const coords = await getCurrentCoordinates();
        if (!mountedRef.current) return;

        const geo = await reverseGeocode(coords);
        if (!mountedRef.current) return;

        if (persisted && isSignificantLocationChange(persisted.coordinates, coords)) {
          dispatch({ type: 'GPS_MOVED', coordinates: coords, address: geo });
        } else {
          await persistLocation(coords, geo);
          await saveRecentLocation(coords, geo);
          const updatedRecents = await loadRecentLocations();
          if (!mountedRef.current) return;
          dispatch({
            type: 'GPS_SILENT_UPDATE',
            coordinates: coords,
            address: geo,
            recents: updatedRecents,
          });
        }
      } catch {
        if (mountedRef.current) dispatch({ type: 'FETCHING_GPS' });
      }
    })();
  }, []);

  // ── Mandatory Permission Prompt ──────────────────────────────────────────
  const requestLocationPermission = useCallback(async () => {
    try {
      const { status } = await ExpoLocation.requestForegroundPermissionsAsync();
      const perm: PermissionStatus = status === 'granted' ? 'granted' : 'denied';
      dispatch({ type: 'PERMISSION_UPDATED', permission: perm });

      if (perm === 'granted') {
        dispatch({ type: 'FETCHING_GPS' });
        const coords = await getCurrentCoordinates();
        const geo = await reverseGeocode(coords);
        await persistLocation(coords, geo);
        await saveRecentLocation(coords, geo);
        const recents = await loadRecentLocations();

        if (mountedRef.current) {
          dispatch({
            type: 'GPS_SILENT_UPDATE',
            coordinates: coords,
            address: geo,
            recents,
          });
        }
      }
    } catch {
      // Permission request failed
    }
  }, []);

  const dismissMovedBanner = useCallback(() => {
    dispatch({ type: 'DISMISS_MOVED' });
  }, []);

  const acceptMovedLocation = useCallback(async () => {
    if (!state.pendingCoordinates || !state.pendingAddress) return;
    const { pendingCoordinates: coords, pendingAddress: address } = state;
    dispatch({ type: 'LOCATION_CONFIRMED', coordinates: coords, address });
    try {
      await persistLocation(coords, address);
      await saveRecentLocation(coords, address);
      const recents = await loadRecentLocations();
      if (mountedRef.current) dispatch({ type: 'RECENTS_UPDATED', recents });

      const authUser = useAuthStore.getState().user;
      if (authUser?.id) {
        const defaultRes = await addressService.getDefaultAddress();
        if (defaultRes.ok && defaultRes.data) {
          await addressService.updateAddress(defaultRes.data.id, {
            latitude: coords.latitude,
            longitude: coords.longitude,
            city: address.city || defaultRes.data.city || undefined,
            state: address.state || defaultRes.data.state || undefined,
            postalCode: address.postalCode || defaultRes.data.postalCode || undefined,
          });
        }
      }
    } catch {
      // Ignore background sync errors
    }
  }, [state.pendingCoordinates, state.pendingAddress]);

  const value = useMemo<LocationContextValue>(
    () => ({
      ...state,
      requestLocationPermission,
      dismissMovedBanner,
      acceptMovedLocation,
    }),
    [state, requestLocationPermission, dismissMovedBanner, acceptMovedLocation]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
});

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useLocation(): LocationContextValue {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation must be used within <LocationProvider>');
  return ctx;
}
