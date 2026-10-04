import React, { useState, useEffect } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { BrandLogo } from '@/features/dashboard/components/header/BrandLogo'
import { useAuth } from '../hooks/useAuth'
import { AlertCircle, Lock, Phone, ArrowRight, RefreshCw } from 'lucide-react'
import { OtpInput } from '../components/OtpInput'
import { ForgotPasswordModal } from '../components/ForgotPasswordModal'

type AuthMode = 'password' | 'otp'
type OtpStep = 'contact' | 'verify'

export const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const {
    isAuthenticated,
    isLoggingIn,
    error,
    login,
    loginWithOtp,
    requestLoginOtp,
    clearError,
  } = useAuth()

  // Authentication Mode: Password vs OTP
  const [authMode, setAuthMode] = useState<AuthMode>('password')

  // Form Fields
  const [contact, setContact] = useState('')
  const [password, setPassword] = useState('')

  // OTP Mode State
  const [otpStep, setOtpStep] = useState<OtpStep>('contact')
  const [otp, setOtp] = useState('')
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [otpNotice, setOtpNotice] = useState<string | null>(null)

  // Forgot Password Modal State
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false)

  // Local Validation Error
  const [localValidationError, setLocalValidationError] = useState<string | null>(null)

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [resendCooldown])

  // If already authenticated, redirect to /dashboard immediately
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  // Input Sanitization: 10-digit numeric contact
  const handleContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.replace(/\D/g, '').slice(0, 10)
    setContact(sanitized)
    if (error) clearError()
    if (localValidationError) setLocalValidationError(null)
    if (otpNotice) setOtpNotice(null)
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value)
    if (error) clearError()
    if (localValidationError) setLocalValidationError(null)
  }

  const handleSwitchMode = (mode: AuthMode) => {
    setAuthMode(mode)
    setOtpStep('contact')
    setOtp('')
    setOtpNotice(null)
    setLocalValidationError(null)
    if (error) clearError()
  }

  // 1. Password Login Submit
  const handlePasswordSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLocalValidationError(null)

    if (!contact.trim()) {
      setLocalValidationError('Please enter your 10-digit contact number.')
      return
    }

    if (!/^\d{10}$/.test(contact.trim())) {
      setLocalValidationError('Please enter a valid 10-digit contact number.')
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

  // 2. Request OTP (OTP Mode Step 1)
  const handleRequestOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLocalValidationError(null)
    setOtpNotice(null)

    const cleanContact = contact.trim()
    if (!cleanContact) {
      setLocalValidationError('Please enter your 10-digit contact number.')
      return
    }

    if (!/^\d{10}$/.test(cleanContact)) {
      setLocalValidationError('Please enter a valid 10-digit contact number.')
      return
    }

    setIsSendingOtp(true)
    try {
      const response = await requestLoginOtp(cleanContact)
      setOtpStep('verify')
      setResendCooldown(60)
      setOtpNotice(response.message || 'Verification OTP sent to your registered mobile number.')
      setOtp('')
    } catch {
      // Error is set in store and captured by activeError
    } finally {
      setIsSendingOtp(false)
    }
  }

  // 3. Resend OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isSendingOtp) return
    setLocalValidationError(null)
    setOtpNotice(null)
    setIsSendingOtp(true)

    try {
      const response = await requestLoginOtp(contact.trim())
      setResendCooldown(60)
      setOtpNotice(response.message || 'OTP resent successfully.')
      setOtp('')
    } catch {
      // Error handled by store
    } finally {
      setIsSendingOtp(false)
    }
  }

  // 4. Verify OTP & Login (OTP Mode Step 2)
  const handleVerifyOtpSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLocalValidationError(null)

    if (otp.length < 6) {
      setLocalValidationError('Please enter the complete 6-digit OTP.')
      return
    }

    const success = await loginWithOtp({
      contact: contact.trim(),
      otp: otp.trim(),
    })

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

        {/* Mode Selector Toggle */}
        <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 mb-6 text-xs font-semibold select-none">
          <button
            type="button"
            onClick={() => handleSwitchMode('password')}
            className={`rounded-lg py-2 transition-all cursor-pointer ${
              authMode === 'password'
                ? 'bg-white text-[#0B2545] shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Login with Password
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('otp')}
            className={`rounded-lg py-2 transition-all cursor-pointer ${
              authMode === 'otp'
                ? 'bg-white text-[#0B2545] shadow-xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Login with OTP
          </button>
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

        {/* Success / Info Notice */}
        {otpNotice && !activeError && (
          <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/80 p-3 text-xs text-[#0F56B3] animate-in fade-in-0 duration-150">
            <span className="leading-snug font-medium">{otpNotice}</span>
          </div>
        )}

        {/* MODE 1: PASSWORD LOGIN */}
        {authMode === 'password' && (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-contact"
                className="block text-xs font-semibold text-slate-700"
              >
                Contact Number
              </label>
              <div className="relative mt-1.5">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Phone className="h-4 w-4" />
                </div>
                <input
                  id="login-contact"
                  type="text"
                  inputMode="numeric"
                  pattern="\d*"
                  maxLength={10}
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
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setIsForgotPasswordOpen(true)}
                  className="text-xs font-medium text-[#0F56B3] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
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
                disabled={isLoggingIn || contact.length < 10 || !password}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#0E4FA4] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F56B3]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
        )}

        {/* MODE 2: OTP LOGIN */}
        {authMode === 'otp' && (
          <>
            {/* Step 1: Enter Contact & Request OTP */}
            {otpStep === 'contact' && (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label
                    htmlFor="otp-contact"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Contact Number
                  </label>
                  <div className="relative mt-1.5">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <Phone className="h-4 w-4" />
                    </div>
                    <input
                      id="otp-contact"
                      type="text"
                      inputMode="numeric"
                      pattern="\d*"
                      maxLength={10}
                      autoComplete="tel"
                      disabled={isSendingOtp}
                      value={contact}
                      onChange={handleContactChange}
                      placeholder="e.g. 9876543210"
                      className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-300 focus:border-[#0F56B3] focus:outline-none focus:ring-3 focus:ring-[#0F56B3]/15 disabled:bg-slate-50 disabled:cursor-not-allowed"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSendingOtp || contact.length < 10}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#0E4FA4] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F56B3]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isSendingOtp ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        <span>Sending OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>Get OTP</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 2: Enter 6-digit OTP & Verify */}
            {otpStep === 'verify' && (
              <form onSubmit={handleVerifyOtpSubmit} className="space-y-5">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      Enter 6-Digit OTP
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpStep('contact')
                        setOtp('')
                        setOtpNotice(null)
                        setLocalValidationError(null)
                        if (error) clearError()
                      }}
                      className="text-xs font-medium text-[#0F56B3] hover:underline cursor-pointer"
                    >
                      Change Number
                    </button>
                  </div>

                  <OtpInput
                    value={otp}
                    onChange={(code) => {
                      setOtp(code)
                      if (activeError) {
                        setLocalValidationError(null)
                        clearError()
                      }
                    }}
                    disabled={isLoggingIn}
                    error={Boolean(activeError)}
                    autoFocus
                  />
                </div>

                {/* Resend Cooldown */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-500">Didn't receive the OTP?</span>
                  {resendCooldown > 0 ? (
                    <span className="font-medium text-slate-400">
                      Resend OTP in {resendCooldown}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={isSendingOtp}
                      className="flex items-center gap-1 font-semibold text-[#0F56B3] hover:text-[#0E4FA4] transition-colors cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Resend OTP</span>
                    </button>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isLoggingIn || otp.length < 6}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#0E4FA4] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F56B3]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isLoggingIn ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <span>Verify & Sign In</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </>
        )}

        {/* Development Reference Note (Non-intrusive metadata) */}
        <div className="mt-8 border-t border-slate-100 pt-4 text-center">
          <p className="text-[11px] text-slate-400">
            Healthcare staff portal • Secured by Welldone Health Identity
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {isForgotPasswordOpen && (
        <ForgotPasswordModal
          isOpen={isForgotPasswordOpen}
          onClose={() => setIsForgotPasswordOpen(false)}
          initialContact={contact}
          onSuccess={(updatedContact) => {
            setIsForgotPasswordOpen(false)
            setAuthMode('password')
            setContact(updatedContact)
          }}
        />
      )}
    </div>
  )
}
