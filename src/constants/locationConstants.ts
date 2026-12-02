import { Platform } from 'react-native';
export const LOCATION_CHANGE_THRESHOLD_METERS = 800;
export const GPS_TIMEOUT_MS = 10000;
export const GPS_MAX_AGE_MS = 5 * 60 * 1000; // 5 minutes — last-known cache window

export const STORAGE_KEYS = {
  SAVED_LOCATION: 'mubryx_saved_location',
  RECENT_LOCATIONS: 'mubryx_recent_locations',
  LOCATION_PERMISSION_ASKED: 'mubryx_location_permission_asked',
} as const;

export const MAX_RECENT_LOCATIONS = 5;

export const GOOGLE_GEOCODING_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_API_KEY ?? '';

/**
 * Lets the Google key be restricted to "Android apps" in Google Cloud.
 * REST calls (Geocoding / Places) only pass that restriction when they carry
 * the package name and the SHA-1 of the certificate the installed app is
 * signed with — for Play installs, the Play *app signing* key's SHA-1
 * (Play Console → App integrity). Leave the SHA-1 unset while the key is
 * unrestricted; nothing changes then.
 */
const ANDROID_PACKAGE = 'com.mubryx.customer';
const ANDROID_CERT_SHA1 = (process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CERT_SHA1 ?? '')
  .replace(/[^0-9a-fA-F]/g, '')
  .toUpperCase();

export function googleApiHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { 'X-Goog-Api-Key': GOOGLE_GEOCODING_API_KEY, ...(extra || {}) };
  if (Platform.OS === 'android' && ANDROID_CERT_SHA1.length === 40) {
    headers['X-Android-Package'] = ANDROID_PACKAGE;
    headers['X-Android-Cert'] = ANDROID_CERT_SHA1;
  }
  return headers;
}
export const GEOCODING_BASE_URL = 'https://maps.googleapis.com/maps/api/geocode/json';
export const PLACES_AUTOCOMPLETE_URL = 'https://places.googleapis.com/v1/places:autocomplete';
export const PLACE_DETAILS_URL = 'https://places.googleapis.com/v1/places/';
export const SEARCH_DEBOUNCE_MS = 250;
