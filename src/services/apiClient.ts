import { Platform } from 'react-native';
import { ApiError } from '@/utils/errors';
import { Storage } from '@/services/storage';

const PRODUCTION_API_URL = 'https://api.mubryx.com/api/v1';
const DEFAULT_DEV_API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:3000/api/v1' : 'http://localhost:3000/api/v1';
const DEFAULT_TIMEOUT_MS = 15000;

const resolveApiBaseUrl = (): string => {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location) {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://127.0.0.1:3000/api/v1';
    }
  }
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/^["']|["']$/g, '');
  if (envUrl) {
    // In release/production builds, guarantee we never connect to a local/stale IP
    if (
      !__DEV__ &&
      (envUrl.includes('10.') ||
        envUrl.includes('172.') ||
        envUrl.includes('localhost') ||
        envUrl.includes('192.168.') ||
        envUrl.includes('127.0.0.1'))
    ) {
      return PRODUCTION_API_URL;
    }
    const normalized = envUrl.startsWith('http://api.mubryx.com')
      ? envUrl.replace('http://api.mubryx.com', 'https://api.mubryx.com')
      : envUrl;
    return normalized.endsWith('/v1') ? normalized : `${normalized.replace(/\/$/, '')}/v1`;
  }
  return __DEV__ ? DEFAULT_DEV_API_URL : PRODUCTION_API_URL;
};

export const API_BASE_URL = resolveApiBaseUrl();

export interface ApiResponse<T = any> {
  ok: boolean;
  data?: T;
  error?: string;
  apiError?: ApiError;
  statusCode?: number;
}

function extractErrorMessage(data: any, status: number): string {
  if (!data) {
    return `Request failed with status ${status}`;
  }

  if (typeof data === 'string') {
    return data;
  }

  // Check nested NestJS error object { success: false, error: { message: [...] | "..." } }
  const errObj = data.error && typeof data.error === 'object' ? data.error : data;

  const msg = errObj.message ?? data.message;
  if (Array.isArray(msg)) {
    return msg
      .map((m: any) => (typeof m === 'string' ? m : m?.message || JSON.stringify(m)))
      .join(', ');
  }

  if (typeof msg === 'string') {
    return msg;
  }

  if (typeof data.error === 'string') {
    return data.error;
  }

  if (data.error && typeof data.error.code === 'string') {
    return `Error: ${data.error.code}`;
  }

  if (typeof data === 'object' && typeof data.code === 'string') {
    return `Error: ${data.code}`;
  }

  return `Request failed with status ${status}`;
}

type OnTokenRefreshHandler = () => Promise<string | null>;
let tokenRefreshHandler: OnTokenRefreshHandler | null = null;
let activeRefreshPromise: Promise<string | null> | null = null;

/**
 * Register a global callback to automatically refresh access tokens when a 401 status is encountered.
 */
export function setTokenRefreshHandler(handler: OnTokenRefreshHandler | null) {
  tokenRefreshHandler = handler;
}

/**
 * Single-flight access-token refresh shared by HTTP (401 retry) and the
 * realtime socket (handshake AUTH_* rejection).
 */
export function refreshAccessToken(): Promise<string | null> {
  if (!tokenRefreshHandler) return Promise.resolve(null);
  if (!activeRefreshPromise) {
    activeRefreshPromise = tokenRefreshHandler().finally(() => {
      activeRefreshPromise = null;
    });
  }
  return activeRefreshPromise;
}

type TokenGetter = () => string | null | undefined;
let inMemoryTokenGetter: TokenGetter | null = null;

/**
 * Register an in-memory token getter (e.g. from Zustand store) to bypass disk reads on every request.
 */
export function setAuthTokenGetter(getter: TokenGetter | null) {
  inMemoryTokenGetter = getter;
}

export async function apiFetch<T = any>(
  endpoint: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    body?: any;
    token?: string | null;
    headers?: Record<string, string>;
    signal?: AbortSignal;
    timeoutMs?: number;
    silent?: boolean;
    _isRetry?: boolean;
    cache?: RequestCache;
  } = {}
): Promise<ApiResponse<T>> {
  const { method = 'GET', body, token, headers = {}, signal, timeoutMs = DEFAULT_TIMEOUT_MS, silent = false, _isRetry = false } = options;

  const url = `${API_BASE_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`;
  const requestId = headers['x-request-id'] || `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  const requestHeaders: Record<string, string> = {
    Accept: 'application/json',
    'x-request-id': requestId,
    ...headers,
  };

  if (body !== undefined && body !== null && !requestHeaders['Content-Type']) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  let authToken = token;
  if (!authToken && inMemoryTokenGetter) {
    authToken = inMemoryTokenGetter() || null;
  }
  if (!authToken) {
    authToken = await Storage.getItem('mubryx_access_token');
  }

  if (authToken) {
    requestHeaders.Authorization = `Bearer ${authToken}`;
  }

  const internalController = new AbortController();
  let timerId: any = null;

  if (timeoutMs > 0) {
    timerId = setTimeout(() => {
      internalController.abort('timeout');
    }, timeoutMs);
  }

  if (signal) {
    if (signal.aborted) {
      internalController.abort(signal.reason);
    } else {
      signal.addEventListener('abort', () => internalController.abort(signal.reason), { once: true });
    }
  }

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body ? JSON.stringify(body) : undefined,
      signal: internalController.signal,
      cache: options.cache ?? (method === 'GET' ? 'default' : 'no-store'),
    });

    if (timerId) clearTimeout(timerId);

    // Attempt automatic token refresh on 401 Unauthorized before throwing an error
    const isRefreshEndpoint = endpoint.includes('auth/refresh');
    if (response.status === 401 && !_isRetry && !isRefreshEndpoint && tokenRefreshHandler) {
      if (!activeRefreshPromise) {
        activeRefreshPromise = tokenRefreshHandler().finally(() => {
          activeRefreshPromise = null;
        });
      }
      const refreshedAccessToken = await activeRefreshPromise;
      if (refreshedAccessToken) {
        return apiFetch<T>(endpoint, {
          ...options,
          token: refreshedAccessToken,
          _isRetry: true,
        });
      }
    }

    const rawText = await response.text().catch(() => '');
    let data: any = null;
    try {
      data = rawText ? JSON.parse(rawText) : null;
    } catch {
      data = rawText;
    }

    if (!response.ok) {
      if (!silent && response.status !== 401) {
        console.warn(`[apiClient] HTTP ${response.status} Error on ${method} ${url}`);
        console.warn(`[apiClient] Request Payload:`, JSON.stringify(body, null, 2));
        console.warn(`[apiClient] Raw Response Text:`, rawText);
        console.warn(`[apiClient] Parsed Response Data:`, JSON.stringify(data, null, 2));
      }
      const errorMessage = extractErrorMessage(data, response.status);
      const apiErr = new ApiError(errorMessage, response.status, data?.code);

      return {
        ok: false,
        error: errorMessage,
        apiError: apiErr,
        statusCode: response.status,
      };
    }

    // Automatically unwrap NestJS TransformInterceptor response format { success: true, data: ... }
    let responseData = data;
    if (data && typeof data === 'object' && data.success === true) {
      if (data.meta !== undefined) {
        responseData = {
          data: data.data,
          meta: data.meta,
        };
      } else if (data.data !== undefined) {
        responseData = data.data;
      }
    }

    return {
      ok: true,
      data: responseData,
      statusCode: response.status,
    };
  } catch (err: any) {
    if (timerId) clearTimeout(timerId);

    const isTimeout = internalController.signal.reason === 'timeout' || err?.message?.includes('timeout');
    const isAborted = internalController.signal.aborted || err?.name === 'AbortError';

    if (isTimeout) {
      const timeoutErr = new ApiError('Request timed out after 15 seconds', 408, 'TIMEOUT');
      return {
        ok: false,
        error: timeoutErr.message,
        apiError: timeoutErr,
        statusCode: 408,
      };
    }

    if (isAborted) {
      return {
        ok: false,
        error: 'Request aborted',
        apiError: new ApiError('Request aborted', 0, 'ABORTED'),
      };
    }

    const netErr = new ApiError(
      err?.message || 'Network request failed. Please check backend connection.',
      0,
      'NETWORK_ERROR'
    );

    return {
      ok: false,
      error: netErr.message,
      apiError: netErr,
    };
  }
}
