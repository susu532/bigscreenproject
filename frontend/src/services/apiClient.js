/**
 * apiClient
 * Centralized Axios HTTP client configured for the Bigscreen Survey frontend.
 * - Uses VITE_API_BASE_URL when provided, defaults to http://localhost:8000.
 * - Injects Authorization header for admin-protected endpoints via interceptor.
 * - Exposes small helpers to set/clear token explicitly if needed.
 */

import axios from 'axios'

/**
 * API base URL resolved from environment or sensible default for local dev.
 * Example: VITE_API_BASE_URL="http://127.0.0.1:8000"
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

/**
 * STORAGE_KEYS
 * Keys used in localStorage for persisting session data.
 */
export const STORAGE_KEYS = {
  adminToken: 'adminToken',
  lastSubmittedToken: 'lastSubmittedToken'
}

/**
 * axiosInstance
 * Pre-configured Axios instance for all HTTP requests from the frontend.
 */
const axiosInstance = axios.create({
  baseURL: API_BASE_URL.replace(/\/+$/, ''), // ensure no trailing slash
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest'
  },
  withCredentials: false
})

/**
 * request interceptor
 * Attaches Bearer token to every request when adminToken is present.
 */
axiosInstance.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(STORAGE_KEYS.adminToken)
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
  } catch {
    // ignore storage access issues
  }
  return config
})

/**
 * response interceptor
 * Transparently unwraps successful responses or propagates errors.
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
)

/**
 * setAuthToken
 * Persist an admin auth token for subsequent requests.
 * @param {string} token - JWT or opaque token provided by backend.
 */
export function setAuthToken(token) {
  localStorage.setItem(STORAGE_KEYS.adminToken, token)
}

/**
 * clearAuthToken
 * Remove any persisted admin auth token.
 */
export function clearAuthToken() {
  localStorage.removeItem(STORAGE_KEYS.adminToken)
}

/**
 * getApiClient
 * Obtain the configured Axios client.
 * @returns {import('axios').AxiosInstance}
 */
export function getApiClient() {
  return axiosInstance
}

export default axiosInstance