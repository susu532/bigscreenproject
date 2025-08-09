/**
 * adminService
 * Provides helper APIs for admin authentication flows.
 * - Attempts backend login first.
 * - Falls back to environment secret (VITE_ADMIN_SECRET) for local usage.
 * - Persists auth token using apiClient utilities.
 */

import axiosInstance, { setAuthToken, clearAuthToken, STORAGE_KEYS } from './apiClient.js'

/**
 * adminLogin
 * Authenticate admin using a secret.
 * @param {string} secret - The admin secret/password.
 * @returns {Promise<{ token: string }>}
 */
export async function adminLogin(secret) {
  // Try backend first
  try {
    const res = await axiosInstance.post('/api/admin/login', { secret })
    const token = res?.data?.token
    if (token) {
      setAuthToken(token)
      return { token }
    }
    throw new Error('No token')
  } catch {
    // Fallback to local environment secret for development
    const localSecret = import.meta.env.VITE_ADMIN_SECRET || 'admin'
    if (secret === localSecret) {
      const token = 'mock-admin-token'
      setAuthToken(token)
      return { token }
    }
    throw new Error('Invalid admin secret')
  }
}

/**
 * adminLogout
 * Clear admin authentication state.
 */
export function adminLogout() {
  clearAuthToken()
}

/**
 * isAuthenticated
 * Check whether an admin session exists.
 * @returns {boolean}
 */
export function isAuthenticated() {
  if (typeof window === 'undefined') return false
  return Boolean(localStorage.getItem(STORAGE_KEYS.adminToken))
}