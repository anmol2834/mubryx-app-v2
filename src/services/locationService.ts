import * as ExpoLocation from 'expo-location';
import { Storage } from '@/services/storage';
import {
  GEOCODING_BASE_URL,
  GOOGLE_GEOCODING_API_KEY,
  googleApiHeaders,
  GPS_MAX_AGE_MS,
  GPS_TIMEOUT_MS,
  LOCATION_CHANGE_THRESHOLD_METERS,
  MAX_RECENT_LOCATIONS,
  STORAGE_KEYS,
} from '@/constants/locationConstants';
import { apiFetch } from '@/services/apiClient';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationAddress {
  formatted: string;
  shortLabel: string;
  street: string;
  area: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  landmark: string;
}

export interface RecentLocation {
  id: string;
  coordinates: Coordinates;
  address: LocationAddress;
  usedAt: number;
}

export interface PersistedLocationData {
  coordinates: Coordinates;
  address: LocationAddress;
  savedAt: number;
}

export interface LocationPrediction {
  id: string;
  placeId?: string;
  mainText: string;
  secondaryText: string;
  formattedAddress: string;
  latitude?: number;
  longitude?: number;
  distanceKm?: number;
  distanceLabel?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
}

export type PermissionStatus = 'undetermined' | 'granted' | 'denied' | 'blocked';

// ─── Permission ───────────────────────────────────────────────────────────────

export async function checkLocationPermission(): Promise<PermissionStatus> {
  const { status } = await ExpoLocation.getForegroundPermissionsAsync();
  if (status === 'granted') return 'granted';
  if (status === 'denied') return 'denied';
  return 'undetermined';
}

export async function requestLocationPermission(): Promise<PermissionStatus> {
  const { status, canAskAgain } = await ExpoLocation.requestForegroundPermissionsAsync();
  if (status === 'granted') return 'granted';
  if (!canAskAgain) return 'blocked';
  return 'denied';
}

// ─── GPS ──────────────────────────────────────────────────────────────────────

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)
    ),
  ]);
}

export async function getCurrentCoordinates(): Promise<Coordinates> {
  // 1. Try last-known position — instant, no GPS radio needed.
  //    Use a generous 5-minute window; a 5-min-old fix is accurate enough for service selection.
  const last = await ExpoLocation.getLastKnownPositionAsync({
    maxAge: GPS_MAX_AGE_MS,
    requiredAccuracy: 200,
  });
  if (last) {
    return { latitude: last.coords.latitude, longitude: last.coords.longitude };
  }

  // 2. Fresh fix with hard timeout so it never hangs forever.
  const location = await withTimeout(
    ExpoLocation.getCurrentPositionAsync({ accuracy: ExpoLocation.Accuracy.Balanced }),
    GPS_TIMEOUT_MS,
    'GPS'
  );
  return { latitude: location.coords.latitude, longitude: location.coords.longitude };
}

// ─── Reverse Geocode ──────────────────────────────────────────────────────────

export async function reverseGeocode(coords: Coordinates): Promise<LocationAddress> {
  if (GOOGLE_GEOCODING_API_KEY) {
    try {
      // 8-second timeout on geocode network call
      return await withTimeout(reverseGeocodeWithGoogle(coords), 8000, 'Geocode');
    } catch {
      // fall through to Expo fallback
    }
  }
  try {
    return await withTimeout(reverseGeocodeWithExpo(coords), 8000, 'ExpoGeocode');
  } catch {
    return buildFallbackAddress(coords);
  }
}

async function reverseGeocodeWithExpo(coords: Coordinates): Promise<LocationAddress> {
  const results = await ExpoLocation.reverseGeocodeAsync({
    latitude: coords.latitude,
    longitude: coords.longitude,
  });
  if (!results?.length) return buildFallbackAddress(coords);
  const r = results[0];
  const street = [r.streetNumber, r.street].filter(Boolean).join(' ');
  const area = r.district ?? r.subregion ?? r.name ?? '';
  const city = r.city ?? r.region ?? '';
  const state = r.region ?? '';
  const country = r.country ?? '';
  const postalCode = r.postalCode ?? '';
  const shortLabel = [area, city].filter(Boolean).join(', ') || 'Your Location';
  const formatted = [street, area, city, state, postalCode].filter(Boolean).join(', ') || shortLabel;
  return { formatted, shortLabel, street, area, city, state, country, postalCode, landmark: '' };
}

async function reverseGeocodeWithGoogle(coords: Coordinates): Promise<LocationAddress> {
  // Geocoding (legacy endpoint) reads the key only from the URL; the
  // Android-restriction headers still travel in the request headers.
  const url = `${GEOCODING_BASE_URL}?latlng=${coords.latitude},${coords.longitude}&key=${GOOGLE_GEOCODING_API_KEY}`;
  const res = await fetch(url, { headers: googleApiHeaders() });
  const json = await res.json();
  if (json.status !== 'OK' || !json.results?.length) throw new Error('Google geocoding failed');
  const result = json.results[0];
  const comp: Record<string, string> = {};
  for (const c of result.address_components) {
    for (const t of c.types) comp[t] = c.long_name;
  }
  const street = [comp.street_number, comp.route].filter(Boolean).join(' ');
  const area = comp.sublocality_level_1 ?? comp.sublocality ?? comp.neighborhood ?? '';
  const city = comp.locality ?? comp.administrative_area_level_2 ?? '';
  const state = comp.administrative_area_level_1 ?? '';
  const country = comp.country ?? '';
  const postalCode = comp.postal_code ?? '';
  const landmark = comp.point_of_interest ?? comp.establishment ?? '';
  const shortLabel = [area, city].filter(Boolean).join(', ') || 'Your Location';
  const formatted = result.formatted_address ?? [street, area, city, state, postalCode].filter(Boolean).join(', ');
  return { formatted, shortLabel, street, area, city, state, country, postalCode, landmark };
}

function buildFallbackAddress(coords: Coordinates): LocationAddress {
  return {
    formatted: `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`,
    shortLabel: 'Your Location',
    street: '', area: '', city: '', state: '', country: '', postalCode: '', landmark: '',
  };
}

// ─── Distance ─────────────────────────────────────────────────────────────────

export function getDistanceMeters(a: Coordinates, b: Coordinates): number {
  const R = 6371000;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

function toRad(deg: number) { return (deg * Math.PI) / 180; }

export function isSignificantLocationChange(a: Coordinates, b: Coordinates): boolean {
  return getDistanceMeters(a, b) > LOCATION_CHANGE_THRESHOLD_METERS;
}

// ─── Persistence ──────────────────────────────────────────────────────────────

export async function persistLocation(coords: Coordinates, address: LocationAddress): Promise<void> {
  await Storage.setItem(
    STORAGE_KEYS.SAVED_LOCATION,
    JSON.stringify({ coordinates: coords, address, savedAt: Date.now() })
  );
}

export async function loadPersistedLocation(): Promise<PersistedLocationData | null> {
  try {
    const raw = await Storage.getItem(STORAGE_KEYS.SAVED_LOCATION);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export async function loadRecentLocations(): Promise<RecentLocation[]> {
  try {
    const raw = await Storage.getItem(STORAGE_KEYS.RECENT_LOCATIONS);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export async function saveRecentLocation(coords: Coordinates, address: LocationAddress): Promise<void> {
  const recents = await loadRecentLocations();
  const filtered = recents.filter((r) => getDistanceMeters(r.coordinates, coords) > 200);
  const updated = [
    { id: `${Date.now()}`, coordinates: coords, address, usedAt: Date.now() },
    ...filtered,
  ].slice(0, MAX_RECENT_LOCATIONS);
  await Storage.setItem(STORAGE_KEYS.RECENT_LOCATIONS, JSON.stringify(updated));
}

export async function hasAskedPermissionBefore(): Promise<boolean> {
  const val = await Storage.getItem(STORAGE_KEYS.LOCATION_PERMISSION_ASKED);
  return val === 'true';
}

export async function markPermissionAsked(): Promise<void> {
  await Storage.setItem(STORAGE_KEYS.LOCATION_PERMISSION_ASKED, 'true');
}

export function generateSessionToken(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export async function fetchGooglePlaceDetails(
  placeId: string,
  sessionToken?: string
): Promise<{ coords: Coordinates; address: LocationAddress } | null> {
  if (!placeId) return null;

  // 1. Primary: Check backend place details
  try {
    const res = await apiFetch<any>(`/location/search/details?placeId=${encodeURIComponent(placeId)}`, {
      method: 'GET',
      timeoutMs: 3000,
    });

    if (res.ok && res.data && res.data.latitude && res.data.longitude) {
      const d = res.data;
      const cleanFormatted =
        d.address && d.name && d.address.toLowerCase().includes(d.name.toLowerCase())
          ? d.address
          : d.name && d.address
          ? `${d.name}, ${d.address}`
          : d.address || d.name || 'Selected Location';

      return {
        coords: { latitude: d.latitude, longitude: d.longitude },
        address: {
          formatted: cleanFormatted,
          shortLabel: d.name || d.city || 'Selected Location',
          street: '',
          area: d.address || '',
          city: d.city || '',
          state: d.state || '',
          country: 'India',
          postalCode: d.postalCode || '',
          landmark: d.name || '',
        },
      };
    }
  } catch {
    // Fall through to Google API
  }

  if (!GOOGLE_GEOCODING_API_KEY) return null;

  try {
    // Places API (New v1) Place Details endpoint
    const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(
      placeId
    )}?fields=id,displayName,formattedAddress,location,addressComponents`;

    const res = await withTimeout(
      fetch(url, { headers: googleApiHeaders() }),
      5000,
      'GooglePlaceDetailsNew'
    );
    const data = await res.json();

    if (data && data.location?.latitude && data.location?.longitude) {
      const lat = data.location.latitude;
      const lng = data.location.longitude;
      const components = data.addressComponents || [];

      const getCompText = (type: string) => {
        const found = components.find((c: any) => c.types?.includes(type));
        return found?.longText || found?.shortText || '';
      };

      const city =
        getCompText('locality') ||
        getCompText('administrative_area_level_3') ||
        getCompText('sublocality_level_1') ||
        '';
      const state = getCompText('administrative_area_level_1') || '';
      const country = getCompText('country') || 'India';
      const postalCode = getCompText('postal_code') || '';
      const area = getCompText('sublocality_level_1') || getCompText('sublocality') || '';
      const street = getCompText('route') || getCompText('premise') || '';
      const landmark = data.displayName?.text || '';

      return {
        coords: { latitude: lat, longitude: lng },
        address: {
          formatted: data.formattedAddress || '',
          shortLabel: landmark || city || area || 'Selected Location',
          street,
          area,
          city,
          state,
          country,
          postalCode,
          landmark,
        },
      };
    }
  } catch {
    // Ignore error
  }
  return null;
}

export async function searchPlacePredictions(
  query: string,
  biasCoords?: Coordinates | null,
  biasCity?: string | null,
  sessionToken?: string,
  signal?: AbortSignal,
): Promise<LocationPrediction[]> {
  const trimmed = query.trim();
  if (trimmed.length < 1) return [];

  // 1. Primary Engine: Backend Location Search Gateway (Multi-Signal Ranked with Redis Caching)
  try {
    const params = new URLSearchParams();
    params.set('q', trimmed);
    if (biasCoords?.latitude && biasCoords?.longitude) {
      params.set('lat', String(biasCoords.latitude));
      params.set('lng', String(biasCoords.longitude));
    }
    if (sessionToken) {
      params.set('sessionToken', sessionToken);
    }

    const res = await apiFetch<any>(`/location/search?${params.toString()}`, {
      method: 'GET',
      signal,
      timeoutMs: 4000,
    });

    if (res.ok && res.data && Array.isArray(res.data.results) && res.data.results.length > 0) {
      return res.data.results.map((r: any) => ({
        id: r.placeId,
        placeId: r.placeId,
        mainText: r.name,
        secondaryText: r.address,
        formattedAddress: `${r.name}, ${r.address}`,
        latitude: r.latitude,
        longitude: r.longitude,
        city: r.city,
        state: r.state,
        postalCode: r.postalCode,
        distanceKm: r.distanceKm,
        distanceLabel: r.distanceKm ? `${r.distanceKm} km` : undefined,
      }));
    }
  } catch (err: any) {
    if (err?.name === 'AbortError' || signal?.aborted) {
      throw err;
    }
    // Network or server error -> fall through to client-side fallback engines
  }

  const rawPredictions: LocationPrediction[] = [];

  // 1. Primary Engine: Google Places API (New v1) Autocomplete (POST https://places.googleapis.com/v1/places:autocomplete)
  if (GOOGLE_GEOCODING_API_KEY) {
    try {
      const requestBody: any = {
        input: trimmed,
        includedRegionCodes: ['in'],
      };

      if (biasCoords?.latitude && biasCoords?.longitude) {
        requestBody.locationBias = {
          circle: {
            center: {
              latitude: biasCoords.latitude,
              longitude: biasCoords.longitude,
            },
            radius: 50000.0,
          },
        };
      }

      if (sessionToken) {
        requestBody.sessionToken = sessionToken;
      }

      const res = await withTimeout(
        fetch('https://places.googleapis.com/v1/places:autocomplete', {
          method: 'POST',
          headers: googleApiHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify(requestBody),
        }),
        5000,
        'GooglePlacesAutocompleteNew'
      );
      const data = await res.json();

      if (data && Array.isArray(data.suggestions) && data.suggestions.length > 0) {
        const mapped = data.suggestions
          .filter((s: any) => s.placePrediction)
          .map((s: any) => {
            const p = s.placePrediction;
            const placeId = p.placeId || (p.place ? p.place.replace('places/', '') : '');
            const mainText = p.structuredFormat?.mainText?.text || p.text?.text?.split(',')[0] || '';
            const secondaryText = p.structuredFormat?.secondaryText?.text || p.text?.text || '';
            const formattedAddress = p.text?.text || `${mainText}, ${secondaryText}`;

            return {
              id: placeId,
              placeId,
              mainText,
              secondaryText,
              formattedAddress,
            };
          });
        rawPredictions.push(...mapped);
      }
    } catch {
      // Ignore and fall back
    }
  }

  // 2. Secondary Fallback Engine: Nominatim (OpenStreetMap) if Google API unavailable or 0 POI results
  if (rawPredictions.length === 0) {
    let viewboxParam = '';
    if (biasCoords?.latitude && biasCoords?.longitude) {
      const delta = 0.4;
      const left = (biasCoords.longitude - delta).toFixed(4);
      const right = (biasCoords.longitude + delta).toFixed(4);
      const top = (biasCoords.latitude + delta).toFixed(4);
      const bottom = (biasCoords.latitude - delta).toFixed(4);
      viewboxParam = `&viewbox=${left},${top},${right},${bottom}`;
    }

    try {
      const searchUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        trimmed
      )}&countrycodes=in${viewboxParam}&addressdetails=1&limit=12`;

      const res = await withTimeout(
        fetch(searchUrl, {
          headers: { 'User-Agent': 'MubryxApp/1.0' },
        }),
        4000,
        'Nominatim'
      );
      const data = await res.json();

      if (Array.isArray(data) && data.length > 0) {
        const mapped = data
          .filter((item: any) => {
            const code = item.address?.country_code;
            return !code || code.toLowerCase() === 'in';
          })
          .map((item: any, idx: number) => {
            const addr = item.address || {};
            const mainText =
              item.name || addr.road || addr.suburb || addr.city || item.display_name.split(',')[0];
            const parts = [
              addr.suburb,
              addr.city || addr.town || addr.village,
              addr.state,
              addr.country,
            ].filter(Boolean);
            const secondaryText = parts.join(', ') || item.display_name;
            const lat = parseFloat(item.lat);
            const lon = parseFloat(item.lon);
            return {
              id: item.place_id ? String(item.place_id) : `nom-${idx}-${Date.now()}`,
              placeId: item.place_id ? String(item.place_id) : undefined,
              mainText,
              secondaryText,
              formattedAddress: item.display_name,
              latitude: lat,
              longitude: lon,
              city: addr.city || addr.town || addr.village || addr.county || '',
              state: addr.state || '',
              country: addr.country || 'India',
              postalCode: addr.postcode || '',
            };
          });
        rawPredictions.push(...mapped);
      }
    } catch {
      // Ignore fallback errors
    }
  }

  if (rawPredictions.length === 0) return [];

  // 3. Distance Calculation & Smart Relevance Sorting
  if (!biasCoords?.latitude || !biasCoords?.longitude) {
    return rawPredictions.slice(0, 8);
  }

  const targetCityLower = biasCity ? biasCity.toLowerCase().trim() : '';

  const scored = rawPredictions.map((item) => {
    let distKm = 0;
    let score = 1000;

    if (item.latitude && item.longitude) {
      const distMeters = getDistanceMeters(biasCoords, {
        latitude: item.latitude,
        longitude: item.longitude,
      });
      distKm = distMeters / 1000;
      score = 1000 - distKm;
    }

    const fullText = (
      item.mainText +
      ' ' +
      item.secondaryText +
      ' ' +
      item.formattedAddress
    ).toLowerCase();

    // Exact Query Token Match Boost (+3000 pts for main title match)
    if (item.mainText.toLowerCase().includes(trimmed.toLowerCase())) {
      score += 3000;
    }

    // City Match Boost (+2500 pts)
    if (targetCityLower && fullText.includes(targetCityLower)) {
      score += 2500;
    }

    // Local Radius Boost (+1500 pts for places within 25km)
    if (distKm > 0 && distKm <= 25) {
      score += 1500;
    }

    return {
      item: {
        ...item,
        distanceKm: distKm > 0 ? parseFloat(distKm.toFixed(1)) : undefined,
        distanceLabel: distKm > 0 ? `${distKm.toFixed(1)} km` : undefined,
      },
      score,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  return scored.map((s) => s.item).slice(0, 8);
}
