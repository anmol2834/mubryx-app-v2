import { Platform } from 'react-native';
import { ApiError } from '@/utils/errors';

const DEFAULT_API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';
const DEFAULT_TIMEOUT_MS = 15000; // 15 seconds default API timeout

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL;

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

  if (typeof data.message === 'string') {
    return data.message;
  }

  if (Array.isArray(data.message)) {
    return data.message
      .map((msg: any) => (typeof msg === 'string' ? msg : msg?.message || JSON.stringify(msg)))
      .join(', ');
  }

  if (data.message && typeof data.message === 'object' && typeof data.message.message === 'string') {
    return data.message.message;
  }

  if (typeof data.error === 'string') {
    return data.error;
  }

  if (data.error && typeof data.error === 'object') {
    if (typeof data.error.message === 'string') {
      return data.error.message;
    }
    if (typeof data.error.code === 'string') {
      return `Error: ${data.error.code}`;
    }
  }

  if (typeof data === 'object' && typeof data.code === 'string') {
    return `Error: ${data.code}`;
  }

  return `Request failed with status ${status}`;
}

type OnTokenRefreshHandler = () => Promise<string | null>;
let tokenRefreshHandler: OnTokenRefreshHandler | null = null;

/**
 * Register a global callback to automatically refresh access tokens when a 401 status is encountered.
 */
export function setTokenRefreshHandler(handler: OnTokenRefreshHandler | null) {
  tokenRefreshHandler = handler;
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
    _isRetry?: boolean;
  } = {}
): Promise<ApiResponse<T>> {
  const { method = 'GET', body, token, headers = {}, signal, timeoutMs = DEFAULT_TIMEOUT_MS, _isRetry = false } = options;

  const url = `${API_BASE_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`;

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...headers,
  };

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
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
    });

    if (timerId) clearTimeout(timerId);

    // Attempt automatic token refresh on 401 Unauthorized before throwing an error
    const isRefreshEndpoint = endpoint.includes('auth/refresh');
    if (response.status === 401 && !_isRetry && !isRefreshEndpoint && tokenRefreshHandler) {
      const refreshedAccessToken = await tokenRefreshHandler();
      if (refreshedAccessToken) {
        return apiFetch<T>(endpoint, {
          ...options,
          token: refreshedAccessToken,
          _isRetry: true,
        });
      }
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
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
    const responseData =
      data && typeof data === 'object' && data.success === true && data.data !== undefined
        ? data.data
        : data;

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
