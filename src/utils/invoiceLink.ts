import { Alert, Linking, Platform } from 'react-native';
import { bookingService } from '@/services/bookingService';

const DEFAULT_PRODUCTION_ORIGIN = 'https://api.mubryx.com';

export function getApiServerOrigin(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location) {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://127.0.0.1:3000';
    }
  }
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/^["']|["']$/g, '');
  if (envUrl) {
    if (
      !__DEV__ &&
      (envUrl.includes('10.') ||
        envUrl.includes('172.') ||
        envUrl.includes('localhost') ||
        envUrl.includes('192.168.') ||
        envUrl.includes('127.0.0.1'))
    ) {
      return DEFAULT_PRODUCTION_ORIGIN;
    }
    const clean = envUrl
      .replace(/\/api\/v1\/?$/, '')
      .replace(/\/v1\/?$/, '')
      .replace(/\/$/, '');
    return clean.startsWith('http://api.mubryx.com')
      ? clean.replace('http://api.mubryx.com', 'https://api.mubryx.com')
      : clean;
  }
  return __DEV__
    ? (Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000')
    : DEFAULT_PRODUCTION_ORIGIN;
}

export function resolveApiMediaUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || /^mock:\/\//i.test(trimmed)) return null;
  if (/^(http|https|data):/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) {
    return `${getApiServerOrigin()}${trimmed}`;
  }
  return null;
}

function isSignedUrlNearExpiry(url: string): boolean {
  try {
    const queryIdx = url.indexOf('?');
    if (queryIdx === -1) return false;
    const params = new URLSearchParams(url.slice(queryIdx + 1));
    const expRaw = params.get('exp');
    if (expRaw && /^\d+$/.test(expRaw)) {
      const expSeconds = Number(expRaw);
      if (Number.isFinite(expSeconds) && expSeconds <= Math.floor(Date.now() / 1000) + 60) {
        return true;
      }
    }
    const amzDate = params.get('X-Amz-Date');
    const amzExpires = params.get('X-Amz-Expires');
    if (amzDate && amzExpires && /^\d{8}T\d{6}Z$/.test(amzDate) && /^\d+$/.test(amzExpires)) {
      const iso = `${amzDate.slice(0, 4)}-${amzDate.slice(4, 6)}-${amzDate.slice(6, 8)}T${amzDate.slice(9, 11)}:${amzDate.slice(11, 13)}:${amzDate.slice(13, 15)}Z`;
      const issuedMs = Date.parse(iso);
      const ttlMs = Number(amzExpires) * 1000;
      if (Number.isFinite(issuedMs) && issuedMs + ttlMs <= Date.now() + 60_000) {
        return true;
      }
    }
  } catch {
    // Best-effort expiry inspection
  }
  return false;
}

/**
 * Opens a booking invoice link, refreshing expired signed URLs once via the
 * authenticated backend endpoint so cached bookings never hit 403/401 links.
 */
export async function openInvoiceLink(
  bookingId?: string,
  invoiceUrl?: string | null,
  pendingTitle = 'Tax Invoice',
): Promise<void> {
  let targetUrl = invoiceUrl?.trim() || '';

  if (bookingId && (!targetUrl || isSignedUrlNearExpiry(targetUrl))) {
    try {
      const res = await bookingService.getInvoiceUrl(bookingId);
      const refreshed = res?.data?.invoiceUrl;
      if (refreshed) {
        targetUrl = refreshed;
      }
    } catch {
      // Fall back to existing link if offline or endpoint unavailable
    }
  }

  if (!targetUrl) {
    Alert.alert(
      pendingTitle,
      'Your tax invoice is being processed and will be available shortly.',
    );
    return;
  }

  const fullUrl = targetUrl.startsWith('http')
    ? targetUrl
    : `${getApiServerOrigin()}${targetUrl.startsWith('/') ? '' : '/'}${targetUrl}`;

  try {
    await Linking.openURL(fullUrl);
  } catch {
    Alert.alert('Error', 'Could not open invoice URL');
  }
}
