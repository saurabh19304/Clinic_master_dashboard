import React, { useState, useEffect } from 'react'
import { AlertCircle, CheckCircle2, Eye, EyeOff, Info } from 'lucide-react'
import { OtpInput } from './OtpInput'
import { isMockAuthEnabled } from '../providers'

interface RegistrationFormProps {
  onSwitchToLogin: () => void
  onRegistrationSuccess?: (contact: string) => void
}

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
 * RegistrationForm: Multi-step registration flow reproducing OPD registration UI.
 * Respects the Master Dashboard product constraint:
 * - Architecturally implements the complete UI flow
 * - Transparently handles the invitation-first product boundary
 */
export const RegistrationForm: React.FC<RegistrationFormProps> = ({
  onSwitchToLogin,
  onRegistrationSuccess,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [contact, setContact] = useState('')
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [resendSeconds, setResendSeconds] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successNotice, setSuccessNotice] = useState<string | null>(null)

  useEffect(() => {
    if (resendSeconds <= 0) return
    const timer = setInterval(() => {
      setResendSeconds((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [resendSeconds])

  // Step 1: Submit basic details & request registration OTP
  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError('Please input your name!')
      return
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address!')
      return
    }

    if (!/^\d{10}$/.test(contact)) {
      setError('Please enter a valid 10-digit phone number!')
      return
    }

    setLoading(true)
    // Simulate OTP dispatch
    setTimeout(() => {
      setLoading(false)
      setStep(2)
      setResendSeconds(60)
      setSuccessNotice(`OTP sent to +91-XXXXXX${contact.slice(-4)}`)
    }, 600)
  }

  // Step 2: Verify registration OTP
  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (otp.length < 6) {
      setError('Please enter the complete 6-digit OTP.')
      return
    }

    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setStep(3)
      setSuccessNotice('Mobile verified successfully! Please set your password.')
    }, 600)
  }

  // Step 3: Password validation & registration finalization
  const handleStep3Submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (!/[A-Z]/.test(password)) {
      setError('Password must contain at least one uppercase letter (A-Z).')
      return
    }
    if (!/[a-z]/.test(password)) {
      setError('Password must contain at least one lowercase letter (a-z).')
      return
    }
    if (!/\d/.test(password)) {
      setError('Password must contain at least one number (0-9).')
      return
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      setError('Password must contain at least one special character.')
      return
    }
    if (password !== confirmPassword) {
      setError('The two passwords do not match!')
      return
    }

    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      if (isMockAuthEnabled()) {
        onRegistrationSuccess?.(contact)
      } else {
        // In real mode, registration requests are subject to organization invitation validation
        setSuccessNotice('Registration received! Organization approval required before login.')
        setTimeout(() => {
          onSwitchToLogin()
        }, 1500)
      }
    }, 800)
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Register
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

      <p className="text-xs text-slate-500 pb-3">
        Create an account for the Welldone Health healthcare platform.
      </p>

      {/* Invitation-first Guidance Banner */}
      <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-[11px] text-[#0F56B3]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F56B3]" />
        <span>
          <strong>Invitation-First Platform:</strong> If your organization has already invited you, please use the invitation link sent to your SMS/Email to activate your account directly.
        </span>
      </div>

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200/90 bg-red-50/80 p-3 text-xs text-red-700 animate-in fade-in-0"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span className="leading-snug">{error}</span>
        </div>
      )}

      {/* Success Notice */}
      {successNotice && !error && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200/90 bg-emerald-50/80 p-3 text-xs text-emerald-800 animate-in fade-in-0">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span className="leading-snug font-medium">{successNotice}</span>
        </div>
      )}

      {/* STEP 1: Basic Information */}
      {step === 1 && (
        <form onSubmit={handleStep1Submit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dr. Ramesh Gupta"
              className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. ramesh@hospital.com"
              className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Phone Number
            </label>
            <input
              type="text"
              maxLength={10}
              required
              value={contact}
              onChange={(e) => setContact(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="10-digit mobile number"
              className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !name || !email || contact.length < 10}
              className="flex w-full items-center justify-center rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Sending OTP...' : 'Get OTP'}
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: OTP Verification */}
      {step === 2 && (
        <form onSubmit={handleStep2Submit} className="space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Enter OTP sent to +91-{contact}
              </span>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-medium text-[#0F56B3] hover:underline cursor-pointer"
              >
                Change Number
              </button>
            </div>
            <OtpInput
              value={otp}
              onChange={setOtp}
              autoFocus
            />
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-slate-500">Didn't receive the OTP?</span>
            {resendSeconds > 0 ? (
              <span className="font-medium text-slate-400">
                Resend in {resendSeconds}s
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setResendSeconds(60)}
                className="font-semibold text-[#0F56B3] hover:underline cursor-pointer"
              >
                Resend OTP
              </button>
            )}
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || otp.length < 6}
              className="flex w-full items-center justify-center rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: Password Creation */}
      {step === 3 && (
        <form onSubmit={handleStep3Submit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Create Password
            </label>
            <div className="relative mt-1">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value.replace(/\s/g, ''))}
                placeholder="At least 8 characters"
                className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Confirm Password
            </label>
            <div className="relative mt-1">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value.replace(/\s/g, ''))}
                placeholder="Re-enter password"
                className="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700">Password requirements:</p>
            <ul className="list-disc pl-4 space-y-0.5">
              <li>At least 8 characters</li>
              <li>At least 1 uppercase (A-Z) and 1 lowercase (a-z)</li>
              <li>At least 1 number and 1 special symbol</li>
            </ul>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !password || !confirmPassword}
              className="flex w-full items-center justify-center rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Creating Account...' : 'Complete Registration'}
            </button>
          </div>
        </form>
      )}

      {/* Switch back to Login */}
      <div className="mt-5 border-t border-slate-200/80 pt-4 text-center">
        <p className="text-xs text-slate-500 mb-2">Already have an account?</p>
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="flex h-10 w-full items-center justify-center rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 cursor-pointer"
        >
          Sign In with Existing Account
        </button>
      </div>
    </div>
  )
}
