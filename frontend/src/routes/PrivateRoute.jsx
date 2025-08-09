/**
 * PrivateRoute
 * Route guard that restricts access to authenticated admin users only.
 * - Checks for a persisted admin token in localStorage.
 * - Redirects unauthenticated users to /administration.
 */

import { Navigate, useLocation } from 'react-router-dom'
import { STORAGE_KEYS } from '../services/apiClient.js'

/**
 * PrivateRoute
 * Wrapper component used in route definitions to guard admin routes.
 * @param {object} props - React props
 * @param {import('react').ReactNode} props.children - Protected content to render if authenticated
 * @returns {import('react').ReactElement}
 */
export default function PrivateRoute({ children }) {
  const location = useLocation()

  // Read token from localStorage; existence implies authenticated admin session.
  const token = typeof window !== 'undefined'
    ? localStorage.getItem(STORAGE_KEYS.adminToken)
    : null

  if (!token) {
    // Redirect unauthenticated user to admin login, preserving the intended destination.
    return <Navigate to="/administration" state={{ from: location }} replace />
  }

  // Render the protected content when authenticated.
  return children
}