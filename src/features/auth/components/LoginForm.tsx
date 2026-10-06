import React, { useState } from 'react'
import { Eye, EyeOff, AlertCircle, RefreshCw } from 'lucide-react'
import { OtpInput } from './OtpInput'

interface LoginFormProps {
  contact: string
  setContact: (value: string) => void
  password: string
  setPassword: (value: string) => void
  authMode: 'password' | 'otp'
  setAuthMode: (mode: 'password' | 'otp') => void
  otpStep: 'contact' | 'verify'
  setOtpStep: (step: 'contact' | 'verify') => void
  otp: string
  setOtp: (value: string) => void
  resendCooldown: number
  handleResendOtp: () => void
  isSendingOtp: boolean
  isLoggingIn: boolean
  activeError: string | null
  otpNotice: string | null
  onPasswordSubmit: (e: React.FormEvent<HTMLFormElement>) => void
  onRequestOtp: (e: React.FormEvent<HTMLFormElement>) => void
  onVerifyOtpSubmit: (e: React.FormEvent<HTMLFormElement>) => void
  onForgotPasswordClick: () => void
  onSwitchToRegister: () => void
}

/**
 * YouTube Icon SVG matching OPD "Need Help?" visual indicator
 */
const YouTubeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className || 'h-4 w-4 text-[#FE0000]'}
  >
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
)

/**
 * LoginForm: Login component reproducing the existing OPD Login card experience.
 * Features:
 * - Contact input (10 digits)
 * - Password mode with eye show/hide toggle
 * - OTP mode with segmented 6-digit input and countdown timer
 * - Toggle pill between Password and OTP
 * - Forgot Password link
 * - "Need Help?" YouTube tutorial link
 * - "Create New Account" registration trigger
 */
export const LoginForm: React.FC<LoginFormProps> = ({
  contact,
  setContact,
  password,
  setPassword,
  authMode,
  setAuthMode,
  otpStep,
  setOtpStep,
  otp,
  setOtp,
  resendCooldown,
  handleResendOtp,
  isSendingOtp,
  isLoggingIn,
  activeError,
  otpNotice,
  onPasswordSubmit,
  onRequestOtp,
  onVerifyOtpSubmit,
  onForgotPasswordClick,
  onSwitchToRegister,
}) => {
  const [showPassword, setShowPassword] = useState(false)

  const handleContactChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numeric = e.target.value.replace(/\D/g, '').slice(0, 10)
    setContact(numeric)
  }

  const toggleAuthMode = () => {
    if (authMode === 'password') {
      setAuthMode('otp')
      setOtpStep('contact')
      setOtp('')
    } else {
      setAuthMode('password')
      setOtpStep('contact')
      setOtp('')
    }
  }

  return (
    <div className="w-full">
      {/* 1. Header with Title and Need Help link */}
      <div className="flex items-center justify-between pb-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Sign In
        </h2>
        <a
          href="https://www.youtube.com/watch?v=PDLNsprFQRg"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors"
        >
          <YouTubeIcon className="h-4 w-4 text-[#FE0000]" />
          <span>Need Help?</span>
        </a>
      </div>

      {/* Subtitle */}
      <p className="text-xs text-slate-500 pb-5">
        {authMode === 'password' ? 'Login with password' : 'Login with OTP'}
      </p>

      {/* Error Alert */}
      {activeError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200/90 bg-red-50/80 p-3 text-xs text-red-700 animate-in fade-in-0"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span className="leading-snug">{activeError}</span>
        </div>
      )}

      {/* Success / OTP Notice */}
      {otpNotice && !activeError && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-blue-200/90 bg-blue-50/80 p-3 text-xs text-[#0F56B3] animate-in fade-in-0">
          <span className="leading-snug font-medium">{otpNotice}</span>
        </div>
      )}

      {/* 2. MODE: PASSWORD LOGIN */}
      {authMode === 'password' && (
        <form onSubmit={onPasswordSubmit} className="space-y-4">
          {/* Contact Field */}
          <div>
            <label
              htmlFor="login-contact"
              className="block text-xs font-semibold text-slate-700"
            >
              Contact
            </label>
            <input
              id="login-contact"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={10}
              autoComplete="username"
              disabled={isLoggingIn}
              value={contact}
              onChange={handleContactChange}
              placeholder="Enter 10-digit mobile number"
              className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-400 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20 disabled:bg-slate-50"
            />
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-slate-700"
            >
              Password
            </label>
            <div className="relative mt-1">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                disabled={isLoggingIn}
                value={password}
                onChange={(e) => setPassword(e.target.value.replace(/\s/g, ''))}
                placeholder="Enter password"
                className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-400 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20 disabled:bg-slate-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {/* Forgot Password Link */}
            <div className="mt-1.5 text-right">
              <button
                type="button"
                onClick={onForgotPasswordClick}
                className="text-xs font-medium text-[#0F56B3] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
          </div>

          {/* Primary Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoggingIn || contact.length < 10 || !password}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F56B3]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoggingIn ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  <span>Logging in...</span>
                </>
              ) : (
                <span>Login</span>
              )}
            </button>
          </div>
        </form>
      )}

      {/* 3. MODE: OTP LOGIN */}
      {authMode === 'otp' && (
        <>
          {otpStep === 'contact' ? (
            <form onSubmit={onRequestOtp} className="space-y-4">
              <div>
                <label
                  htmlFor="otp-contact-input"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Contact
                </label>
                <input
                  id="otp-contact-input"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={10}
                  autoComplete="tel"
                  disabled={isSendingOtp}
                  value={contact}
                  onChange={handleContactChange}
                  placeholder="Enter 10-digit mobile number"
                  className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-400 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20 disabled:bg-slate-50"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSendingOtp || contact.length < 10}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F56B3]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSendingOtp ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      <span>Sending OTP...</span>
                    </>
                  ) : (
                    <span>Get OTP</span>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={onVerifyOtpSubmit} className="space-y-4">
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
                    }}
                    className="text-xs font-medium text-[#0F56B3] hover:underline cursor-pointer"
                  >
                    Change Number
                  </button>
                </div>

                <OtpInput
                  value={otp}
                  onChange={setOtp}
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
                    Resend in {resendCooldown}s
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
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F56B3]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isLoggingIn ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Verify & Login</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </>
      )}

      {/* 4. Bottom Actions: Toggle Pill, Divider, Create Account */}
      <div className="mt-5 flex flex-col items-center gap-4">
        {/* Toggle Pill Button */}
        <button
          type="button"
          onClick={toggleAuthMode}
          className="flex h-11 w-full items-center justify-center rounded-xl bg-[#F7FAFF] border border-blue-100/70 text-sm font-medium text-slate-700 transition-colors hover:bg-blue-50/70 hover:text-slate-900 cursor-pointer"
        >
          {`Want to sign in with ${authMode === 'password' ? 'OTP' : 'Password'}?`}
        </button>

        <div className="w-full border-t border-slate-200/80 my-1" />

        {/* Create New Account Button */}
        <div className="flex w-full flex-col items-center gap-2.5 text-center">
          <p className="text-xs text-slate-500 m-0">Don't have an account?</p>
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="flex h-10 w-full items-center justify-center rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:border-slate-400 cursor-pointer"
          >
            Create New Account
          </button>
        </div>
      </div>
    </div>
  )
}
