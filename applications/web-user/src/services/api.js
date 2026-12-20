import axios from 'axios';
import { API_BASE_URL } from '../constants';

export class ApiError extends Error {
  constructor({ message, status = 500, code = 'INTERNAL_SERVER_ERROR', details, requestId }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

export function isEnvelope(payload) {
  return (
    Boolean(payload) &&
    typeof payload === 'object' &&
    'success' in payload &&
    'data' in payload &&
    'requestId' in payload
  );
}

export function unwrapItem(payload) {
  if (isEnvelope(payload)) {
    return payload.data;
  }
  return payload;
}

export function unwrapList(payload) {
  const unwrapped = unwrapItem(payload);
  return Array.isArray(unwrapped) ? unwrapped : [];
}

export function unwrapPage(payload) {
  return {
    items: unwrapList(payload),
    pagination: isEnvelope(payload) ? payload.meta?.pagination ?? null : null,
  };
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      try {
        const storedAuth = window.localStorage.getItem('fresh-meadow-customer-auth');
        if (storedAuth) {
          const parsed = JSON.parse(storedAuth);
          const token = parsed?.state?.token;
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
      } catch {
        // Ignore storage parse failure
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject(
        new ApiError({
          message: 'Terjadi kendala pada jaringan server',
          status: 0,
          code: 'NETWORK_ERROR',
        }),
      );
    }
    const body = error.response.data;
    return Promise.reject(
      new ApiError({
        message: body?.message || body?.msg || error.message || 'Terjadi kendala pada jaringan server',
        status: error.response.status,
        code: body?.error?.code || 'HTTP_ERROR',
        details: body?.error?.details,
        requestId: body?.requestId,
      }),
    );
  },
);

export default apiClient;
