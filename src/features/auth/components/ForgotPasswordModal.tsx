import React, { useState, useEffect } from 'react'
import {
  X,
  KeyRound,
  Phone,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  RefreshCw,
} from 'lucide-react'
import { OtpInput } from './OtpInput'
import { useAuth } from '../hooks/useAuth'
import { validatePasswordComplexity } from '../providers/mockAuthProvider'

interface ForgotPasswordModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (contact: string) => void
  initialContact?: string
}

type ResetStep = 'contact' | 'otp' | 'password' | 'success'

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialContact = '',
}) => {
  const { requestPasswordResetOtp, verifyPasswordResetOtp, confirmPasswordReset } = useAuth()

  const [step, setStep] = useState<ResetStep>('contact')
  const [contact, setContact] = useState(() => initialContact.replace(/\D/g, '').slice(0, 10))
  const [otp, setOtp] = useState('')
  const [resetToken, setResetToken] = useState<string | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Resend cooldown timer in seconds
  const [resendCooldown, setResendCooldown] = useState(0)

  // Cooldown countdown effect
  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [resendCooldown])

  if (!isOpen) return null

  // Password rules validation
  const complexity = validatePasswordComplexity(newPassword)
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword

  // Handlers
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const cleanContact = contact.trim()

    if (!cleanContact) {
      setError('Please enter your 10-digit registered contact number.')
      return
    }

    if (!/^\d{10}$/.test(cleanContact)) {
      setError('Please enter a valid 10-digit mobile number.')
      return
    }

    setIsLoading(true)
    try {
      await requestPasswordResetOtp(cleanContact)
      setStep('otp')
      setResendCooldown(60)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (otp.length < 6) {
      setError('Please enter the complete 6-digit OTP.')
      return
    }

    setIsLoading(true)
    try {
      const response = await verifyPasswordResetOtp({
        contact: contact.trim(),
        otp: otp.trim(),
      })
      // Kept in memory only as specified by docs/AUTH_FRONTEND_INTEGRATION.md (Section 3.7)
      setResetToken(response.reset_token)
      setStep('password')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid or expired OTP.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isLoading) return
    setError(null)
    setIsLoading(true)
    try {
      await requestPasswordResetOtp(contact.trim())
      setResendCooldown(60)
      setOtp('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend OTP.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!resetToken) {
      setError('Password reset token expired or missing. Please restart password reset.')
      setStep('contact')
      return
    }

    if (!complexity.valid) {
      setError(complexity.error || 'Password does not meet complexity requirements.')
      return
    }

    if (!passwordsMatch) {
      setError('Passwords do not match.')
      return
    }

    setIsLoading(true)
    try {
      await confirmPasswordReset({
        reset_token: resetToken,
        new_password: newPassword,
      })
      setStep('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in-0 duration-150"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xl sm:p-8 animate-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Modal Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F56B3]/10 text-[#0F56B3] ring-8 ring-[#0F56B3]/5">
            <KeyRound className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-[#0B2545]">
            {step === 'success' ? 'Password Reset Complete' : 'Reset Your Password'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 max-w-xs">
            {step === 'contact' && 'Enter your registered 10-digit mobile number to receive a verification OTP.'}
            {step === 'otp' && `Enter the 6-digit verification code sent to +91 ${contact}.`}
            {step === 'password' && 'Create a strong, secure new password for your Master Dashboard account.'}
            {step === 'success' && 'Your credentials have been successfully updated.'}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200/80 bg-red-50/80 p-3 text-xs text-red-700 animate-in fade-in-0 duration-150"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <span className="leading-snug">{error}</span>
          </div>
        )}

        {/* STEP 1: ENTER CONTACT */}
        {step === 'contact' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label
                htmlFor="reset-contact"
                className="block text-xs font-semibold text-slate-700"
              >
                Registered Contact Number
              </label>
              <div className="relative mt-1.5">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Phone className="h-4 w-4" />
                </div>
                <input
                  id="reset-contact"
                  type="text"
                  inputMode="numeric"
                  pattern="\d*"
                  maxLength={10}
                  disabled={isLoading}
                  value={contact}
                  onChange={(e) => {
                    const sanitized = e.target.value.replace(/\D/g, '').slice(0, 10)
                    setContact(sanitized)
                    if (error) setError(null)
                  }}
                  placeholder="e.g. 9876543210"
                  className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-300 focus:border-[#0F56B3] focus:outline-none focus:ring-3 focus:ring-[#0F56B3]/15 disabled:bg-slate-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || contact.length < 10}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#0E4FA4] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F56B3]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  <span>Sending OTP...</span>
                </>
              ) : (
                <>
                  <span>Send Verification OTP</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* STEP 2: VERIFY OTP */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Verification Code
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setStep('contact')
                    setOtp('')
                    setError(null)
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
                  if (error) setError(null)
                }}
                disabled={isLoading}
                error={Boolean(error)}
                autoFocus
              />
            </div>

            {/* Resend Cooldown */}
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-500">Didn't receive the code?</span>
              {resendCooldown > 0 ? (
                <span className="font-medium text-slate-400">
                  Resend OTP in {resendCooldown}s
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isLoading}
                  className="flex items-center gap-1 font-semibold text-[#0F56B3] hover:text-[#0E4FA4] transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Resend OTP</span>
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading || otp.length < 6}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#0E4FA4] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F56B3]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>Verify & Continue</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* STEP 3: NEW PASSWORD */}
        {step === 'password' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label
                htmlFor="new-password"
                className="block text-xs font-semibold text-slate-700"
              >
                New Password
              </label>
              <div className="relative mt-1.5">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  disabled={isLoading}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value)
                    if (error) setError(null)
                  }}
                  placeholder="At least 8 characters"
                  className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-300 focus:border-[#0F56B3] focus:outline-none focus:ring-3 focus:ring-[#0F56B3]/15 disabled:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Confirm New Password
              </label>
              <div className="relative mt-1.5">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  disabled={isLoading}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    if (error) setError(null)
                  }}
                  placeholder="Re-enter new password"
                  className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-10 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-300 focus:border-[#0F56B3] focus:outline-none focus:ring-3 focus:ring-[#0F56B3]/15 disabled:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Password Requirements Checklist */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-[11px] space-y-1.5">
              <span className="font-semibold text-slate-600 block">Password Requirements:</span>
              <div className="grid grid-cols-2 gap-1 text-slate-500">
                <span className={newPassword.length >= 8 ? 'text-emerald-600 font-medium' : ''}>
                  • 8+ characters
                </span>
                <span className={/[A-Z]/.test(newPassword) ? 'text-emerald-600 font-medium' : ''}>
                  • 1 uppercase letter
                </span>
                <span className={/[a-z]/.test(newPassword) ? 'text-emerald-600 font-medium' : ''}>
                  • 1 lowercase letter
                </span>
                <span className={/[0-9]/.test(newPassword) ? 'text-emerald-600 font-medium' : ''}>
                  • 1 number
                </span>
                <span className={/[!@#$%^&*(),.?":{}|<>]/.test(newPassword) ? 'text-emerald-600 font-medium' : ''}>
                  • 1 special char
                </span>
                <span className={passwordsMatch ? 'text-emerald-600 font-medium' : ''}>
                  • Passwords match
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !complexity.valid || !passwordsMatch}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#0E4FA4] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#0F56B3]/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  <span>Updating Password...</span>
                </>
              ) : (
                <span>Reset Password</span>
              )}
            </button>
          </form>
        )}

        {/* STEP 4: SUCCESS */}
        {step === 'success' && (
          <div className="flex flex-col items-center text-center space-y-4 pt-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-900">
                Password Successfully Updated
              </p>
              <p className="text-xs text-slate-500 max-w-xs">
                Your Master Dashboard password has been changed. You can now sign in using your new credentials.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSuccess(contact)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F56B3] py-2.5 px-4 text-sm font-semibold text-white shadow-xs transition-all hover:bg-[#0E4FA4] cursor-pointer"
            >
              <span>Back to Sign In</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
