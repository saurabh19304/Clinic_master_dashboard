import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'

interface ProtectedRouteProps {
  children?: React.ReactNode
}

/**
 * ProtectedRoute: Real route protection guard driven by centralized auth store.
 *
 * States:
 * - 'loading': Renders a minimal, elegant loading screen while session is being verified.
 * - 'unauthenticated': Redirects to /login.
 * - 'authenticated': Renders the protected application / child routes.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { status } = useAuth()

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#EDF2F7] antialiased">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#0F56B3]/30 border-t-[#0F56B3]" />
          <span className="text-xs font-medium tracking-wide text-slate-500">
            Verifying Master Dashboard session...
          </span>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace />
  }

  return children ? <>{children}</> : <Outlet />
}

