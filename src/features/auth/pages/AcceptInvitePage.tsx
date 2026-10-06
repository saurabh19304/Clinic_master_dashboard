import React, { useState, useEffect } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  Phone,
  ArrowRight,
  RefreshCw,
  Eye,
  EyeOff,
  UserCheck,
} from 'lucide-react'
import { OtpInput } from '../components/OtpInput'
import { BrandLogo } from '@/features/dashboard/components/header/BrandLogo'

/**
 * AcceptInvitePage: Reproduces the existing OPD invitation acceptance experience.
 *
 * Route: /accept-invite?token=xyz
 * Flow:
 * 1. Validates token query parameter (shows invalid link alert if absent).
 * 2. Step 1: Verify phone number via OTP.
 * 3. Step 2: Create secure password with validation policy.
 * 4. Step 3: Account activation confirmation -> continue to login.
 */
export const AcceptInvitePage: React.FC = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  // The invitation link requires a token parameter, e.g. /accept-invite?token=xxx
  const inviteToken = searchParams.get('token')

  const [contact, setContact] = useState('')
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [successNotice, setSuccessNotice] = useState<string | null>(null)

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [resendCooldown])

  // Missing or expired token state
  if (!inviteToken) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#F7FAFF] px-4 py-8 text-slate-900 antialiased">
        <div className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-8 shadow-sm text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600 ring-8 ring-red-50/50">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Invalid Invite Link
          </h2>
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
            This invitation link is missing a valid token or has expired. Please ask your facility administrator to resend your invitation.
          </p>

          <div className="mt-6">
            <Link
              to="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4]"
            >
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Step 1: Send OTP to invitee's contact
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!/^\d{10}$/.test(contact)) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }

    setIsSendingOtp(true)
    setTimeout(() => {
      setIsSendingOtp(false)
      setResendCooldown(60)
      setSuccessNotice(`OTP sent to +91-XXXXXX${contact.slice(-4)}`)
    }, 600)
  }

  // Step 1b: Verify OTP
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (otp.length < 6) {
      setError('Please enter the complete 6-digit OTP.')
      return
    }

    setIsVerifying(true)
    setTimeout(() => {
      setIsVerifying(false)
      setStep(2)
      setSuccessNotice('Phone verified! Please create your password.')
    }, 600)
  }

  // Step 2: Set Password
  const handleSetPassword = (e: React.FormEvent) => {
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

    setIsVerifying(true)
    setTimeout(() => {
      setIsVerifying(false)
      setStep(3)
    }, 800)
  }

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#F7FAFF] px-4 py-8 text-slate-900 antialiased">
      <div className="w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-8 shadow-sm sm:p-10 transition-all">
        {/* Header with Logo */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3">
            <BrandLogo />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[#0B2545]">
            Activate Your Account
          </h1>
          <p className="mt-1 text-xs text-slate-500 max-w-xs">
            Verify your phone number and set a password to join your facility.
          </p>
        </div>

        {/* Steps Progress Indicator */}
        <div className="mb-6 grid grid-cols-3 gap-2 text-center text-xs">
          <div className={`rounded-lg py-1.5 font-semibold transition-all ${
            step >= 1 ? 'bg-blue-50 text-[#0F56B3] ring-1 ring-[#0F56B3]/20' : 'bg-slate-100 text-slate-400'
          }`}>
            1. Verify OTP
          </div>
          <div className={`rounded-lg py-1.5 font-semibold transition-all ${
            step >= 2 ? 'bg-blue-50 text-[#0F56B3] ring-1 ring-[#0F56B3]/20' : 'bg-slate-100 text-slate-400'
          }`}>
            2. Password
          </div>
          <div className={`rounded-lg py-1.5 font-semibold transition-all ${
            step === 3 ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20' : 'bg-slate-100 text-slate-400'
          }`}>
            3. Done
          </div>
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
        {successNotice && !error && step !== 3 && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-blue-200/90 bg-blue-50/80 p-3 text-xs text-[#0F56B3] animate-in fade-in-0">
            <span className="leading-snug font-medium">{successNotice}</span>
          </div>
        )}

        {/* STEP 1: Phone & OTP Verification */}
        {step === 1 && (
          <div className="space-y-4">
            <form onSubmit={handleSendOtp} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Invited Mobile Number
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Phone className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    maxLength={10}
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="block w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSendingOtp || contact.length < 10}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2 px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] disabled:opacity-50 cursor-pointer"
              >
                {isSendingOtp ? 'Sending OTP...' : resendCooldown > 0 ? `OTP Sent (${resendCooldown}s)` : 'Send Verification OTP'}
              </button>
            </form>

            <div className="pt-2 border-t border-slate-100">
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-2">
                    Enter 6-Digit OTP
                  </span>
                  <OtpInput
                    value={otp}
                    onChange={setOtp}
                    autoFocus={Boolean(contact.length === 10)}
                  />
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Didn't get code?</span>
                  {resendCooldown > 0 ? (
                    <span className="text-slate-400 font-medium">Resend in {resendCooldown}s</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setResendCooldown(60)}
                      className="text-[#0F56B3] font-semibold hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Resend OTP</span>
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isVerifying || otp.length < 6}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] disabled:opacity-50 cursor-pointer"
                >
                  {isVerifying ? 'Verifying OTP...' : 'Verify OTP & Continue'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* STEP 2: Password Setup */}
        {step === 2 && (
          <form onSubmit={handleSetPassword} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Create Password
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value.replace(/\s/g, ''))}
                  placeholder="At least 8 characters"
                  className="block w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20"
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
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value.replace(/\s/g, ''))}
                  placeholder="Re-enter password"
                  className="block w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F56B3] focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/20"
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
              <p className="font-semibold text-slate-700">Password checklist:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>At least 8 characters</li>
                <li>At least 1 uppercase (A-Z) and 1 lowercase (a-z)</li>
                <li>At least 1 number and 1 special symbol</li>
              </ul>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isVerifying || !password || !confirmPassword}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] disabled:opacity-50 cursor-pointer"
              >
                {isVerifying ? 'Activating Account...' : 'Set Password & Activate'}
                <UserCheck className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: Complete & Continue */}
        {step === 3 && (
          <div className="flex flex-col items-center text-center space-y-4 pt-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900">
                Account Activated!
              </h2>
              <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                Your password has been successfully established. You are now ready to access your assigned facility.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate('/login', { replace: true })}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] cursor-pointer"
            >
              <span>Continue to Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
