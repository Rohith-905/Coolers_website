import axios from 'axios';

const defaultApiBaseUrl = process.env.NODE_ENV === 'development' ? 'http://localhost:5000' : '';
export const apiBaseUrl = (process.env.REACT_APP_API_URL ?? defaultApiBaseUrl).replace(/\/+$/, '');

function getAuthHeaders() {
  const token = window.localStorage.getItem('authToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function clearExpiredSession(response) {
  if (response && response.status === 401) {
    window.localStorage.removeItem('authToken');
    window.dispatchEvent(new Event('auth:expired'));
  }
  return response;
}

const api = axios.create({ baseURL: apiBaseUrl });
api.interceptors.request.use((config) => {
  config.headers = { ...config.headers, ...getAuthHeaders() };
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    clearExpiredSession(error.response);
    return Promise.reject(error);
  },
);

export async function apiFetch(path, options = {}) {
  const headers = new Headers(options.headers || {});
  Object.entries(getAuthHeaders()).forEach(([name, value]) => headers.set(name, value));
  const response = await fetch(`${apiBaseUrl}${path}`, { ...options, headers });
  clearExpiredSession(response);
  return response;
}

export default api;
