// import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
// import { API_BASE_URL } from '../utils/config'; // DISABLED FOR MOCK MODE

const TOKEN_KEY = 'auth_token';

// Web-compatible storage fallback
const getStorage = () => {
  if (Platform.OS === 'web') {
    return {
      getItem: (key: string) => {
        try {
          return localStorage.getItem(key);
        } catch {
          return null;
        }
      },
      setItem: (key: string, value: string) => {
        try {
          localStorage.setItem(key, value);
        } catch {
          // Ignore errors
        }
      },
      removeItem: (key: string) => {
        try {
          localStorage.removeItem(key);
        } catch {
          // Ignore errors
        }
      }
    };
  }
  return null;
};

export async function setStoredToken(token: string | null): Promise<void> {
  if (Platform.OS === 'web') {
    const storage = getStorage();
    if (storage) {
      if (token) {
        storage.setItem(TOKEN_KEY, token);
      } else {
        storage.removeItem(TOKEN_KEY);
      }
      return;
    }
  }

  // Native platforms use SecureStore
  try {
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  } catch (error) {
    console.error('Error storing token:', error);
  }
}

export async function getStoredToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    const storage = getStorage();
    if (storage) {
      return storage.getItem(TOKEN_KEY);
    }
    return null;
  }

  // Native platforms use SecureStore
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
}

// ============================================================
// MOCK MODE: No real Axios instance is created.
// All calls to api.get(), api.post(), etc. return empty data.
// This prevents any network requests to the backend.
// ============================================================

const noopResponse = (data: any = {}) => Promise.resolve({ data, status: 200, statusText: 'OK', headers: {}, config: {} });

export const api: any = {
  get: (_url: string, _config?: any) => {
    console.log('[MOCK API] GET intercepted:', _url, '→ returning empty data');
    return noopResponse({ data: [], total: 0, page: 1, limit: 100 });
  },
  post: (_url: string, _data?: any, _config?: any) => {
    console.log('[MOCK API] POST intercepted:', _url, '→ returning empty data');
    return noopResponse({ message: 'ok (mock)' });
  },
  put: (_url: string, _data?: any, _config?: any) => {
    console.log('[MOCK API] PUT intercepted:', _url, '→ returning empty data');
    return noopResponse({ message: 'ok (mock)' });
  },
  delete: (_url: string, _config?: any) => {
    console.log('[MOCK API] DELETE intercepted:', _url, '→ returning empty data');
    return noopResponse({ message: 'ok (mock)' });
  },
  patch: (_url: string, _data?: any, _config?: any) => {
    console.log('[MOCK API] PATCH intercepted:', _url, '→ returning empty data');
    return noopResponse({ message: 'ok (mock)' });
  },
  interceptors: {
    request: { use: () => { }, eject: () => { } },
    response: { use: () => { }, eject: () => { } },
  },
  defaults: { headers: { common: {} } },
};

// Keep createApiClient for type-compat but it returns the mock
export function createApiClient() {
  return api;
}
