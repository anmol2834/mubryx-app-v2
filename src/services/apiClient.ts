import { Platform } from 'react-native';

const DEFAULT_API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_URL;

export interface ApiResponse<T = any> {
  ok: boolean;
  data?: T;
  error?: string;
  statusCode?: number;
}

function extractErrorMessage(data: any, status: number): string {
  if (!data) {
    return `Request failed with status ${status}`;
  }

  if (typeof data === 'string') {
    return data;
  }

  // Check data.message
  if (typeof data.message === 'string') {
    return data.message;
  }

  if (Array.isArray(data.message)) {
    return data.message
      .map((msg: any) => (typeof msg === 'string' ? msg : msg?.message || JSON.stringify(msg)))
      .join(', ');
  }

  if (data.message && typeof data.message === 'object') {
    if (typeof data.message.message === 'string') {
      return data.message.message;
    }
  }

  // Check data.error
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

  // If data itself is an error object e.g. { code, message, path, timestamp }
  if (typeof data === 'object') {
    if (typeof data.code === 'string') {
      return `Error: ${data.code}`;
    }
  }

  return `Request failed with status ${status}`;
}

export async function apiFetch<T = any>(
  endpoint: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    body?: any;
    token?: string | null;
    headers?: Record<string, string>;
  } = {}
): Promise<ApiResponse<T>> {
  const { method = 'GET', body, token, headers = {} } = options;

  const url = `${API_BASE_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`;

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...headers,
  };

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage = extractErrorMessage(data, response.status);

      return {
        ok: false,
        error: errorMessage,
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
    return {
      ok: false,
      error: err?.message || 'Network request failed. Please check backend connection.',
    };
  }
}
