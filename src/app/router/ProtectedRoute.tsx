import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'

interface ProtectedRouteProps {
  children?: React.ReactNode
}

/**
 * ProtectedRoute: Temporary development placeholder for route protection.
 *
 * Current behavior:
 * - Bypasses login checks by default (`isDevAuthenticated = true`) so that
 *   protected routes can be developed and inspected without requiring backend login.
 * - In subsequent steps, this will be wired to the centralized authentication/session store.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  // Temporary dev toggle: set to false to test redirection to /login
  const isDevAuthenticated = true

  if (!isDevAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children ? <>{children}</> : <Outlet />
}
