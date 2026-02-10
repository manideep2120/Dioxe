type AppConfig = {
  apiBaseUrl: string;
};

// ============================================================
// MOCK MODE: All backend URLs are disabled.
// No network requests will be made to any IP or localhost.
// ============================================================

export function getConfig(): AppConfig {
  // ALL BACKEND URLS DISABLED FOR MOCK MODE
  // return { apiBaseUrl: 'http://localhost:5000' };
  // return { apiBaseUrl: 'http://10.0.2.2:5000' };
  return { apiBaseUrl: '' }; // Empty — no backend
}

export const API_BASE_URL = ''; // DISABLED FOR MOCK MODE
export const USE_MOCK_DATA = true;
