import React, { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { BrandLogo } from '@/features/dashboard/components/header/BrandLogo'
import { useAuth } from '../hooks/useAuth'
import { AlertCircle, Lock, Phone } from 'lucide-react'

export const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const { isAuthenticated, isLoggingIn, error, login, clearError } = useAuth()

  const [contact, setContact] = useState('')
  const [password, setPassword] = useState('')
  const [localValidationError, setLocalValidationError] = useState<string | null>(null)

  const handleContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContact(e.target.value)
    if (error) clearError()
    if (localValidationError) setLocalValidationError(null)
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value)
    if (error) clearError()
    if (localValidationError) setLocalValidationError(null)
  }

  // If already authenticated, redirect to /dashboard immediately
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLocalValidationError(null)

    if (!contact.trim()) {
      setLocalValidationError('Please enter your contact number / username.')
      return
    }

    if (!password) {
      setLocalValidationError('Please enter your password.')
      return
    }

    const success = await login({ contact: contact.trim(), password })
    if (success) {
      navigate('/dashboard', { replace: true })
    }
  }

  const activeError = localValidationError || error

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#EDF2F7] px-4 py-8 text-slate-900 antialiased">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-8 shadow-sm transition-all sm:p-10">
        {/* Brand Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3">
            <BrandLogo />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#0B2545]">
            Sign in to Master Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Control center for platform operations, users, and clinical services.
          </p>
        </div>

        {/* Error Alert */}
        {activeError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200/80 bg-red-50/80 p-3 text-xs text-red-700 animate-in fade-in-0 duration-150"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span className="leading-snug">{activeError}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-contact"
              className="block text-xs font-semibold text-slate-700"
            >
              Contact Number / Username
            </label>
            <div className="relative mt-1.5">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Phone className="h-4 w-4" />
              </div>
              <input
                id="login-contact"
                type="text"
                autoComplete="username"
                disabled={isLoggingIn}
                value={contact}
                onChange={handleContactChange}
                placeholder="e.g. 9876543210"
                className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-300 focus:border-[#0F56B3] focus:outline-none focus:ring-3 focus:ring-[#0F56B3]/15 disabled:bg-slate-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-slate-700"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Lock className="h-4 w-4" />
              </div>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                disabled={isLoggingIn}
                value={password}
                onChange={handlePasswordChange}
                placeholder="••••••••••••"
                className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-300 focus:border-[#0F56B3] focus:outline-none focus:ring-3 focus:ring-[#0F56B3]/15 disabled:bg-slate-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#0E4FA4] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F56B3]/30 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoggingIn ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
