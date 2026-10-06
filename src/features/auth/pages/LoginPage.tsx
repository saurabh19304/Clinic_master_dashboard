import React, { useState, useEffect } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { AuthLayout } from '../components/AuthLayout'
import { LoginForm } from '../components/LoginForm'
import { RegistrationForm } from '../components/RegistrationForm'
import { ForgotPasswordModal } from '../components/ForgotPasswordModal'

type AuthMode = 'password' | 'otp'
type OtpStep = 'contact' | 'verify'
type PageView = 'login' | 'register'

/**
 * LoginPage: Main authentication entry point for Master Dashboard.
 * Recreates visual and functional parity with the Welldone OPD login & registration experience.
 *
 * Structure:
 * - AuthLayout: Split-screen desktop layout with marketing carousel on right
 * - LoginForm: Contact, Password/OTP login modes, YouTube "Need Help?" guide, Forgot Password
 * - RegistrationForm: Multi-step registration flow respecting invitation-first gating
 * - ForgotPasswordModal: 3-step modal for resetting credentials
 */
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

  // Primary view: Login vs Registration
  const [pageView, setPageView] = useState<PageView>('login')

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

  // Clear errors when switching modes or values
  const handleSwitchAuthMode = (mode: AuthMode) => {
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
      setOtpNotice(response.message || `OTP sent to +91-XXXXXX${cleanContact.slice(-4)}`)
      setOtp('')
    } catch {
      // Error captured by auth store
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
    <AuthLayout>
      {pageView === 'login' ? (
        <LoginForm
          contact={contact}
          setContact={(val) => {
            setContact(val)
            if (activeError) {
              setLocalValidationError(null)
              clearError()
            }
          }}
          password={password}
          setPassword={(val) => {
            setPassword(val)
            if (activeError) {
              setLocalValidationError(null)
              clearError()
            }
          }}
          authMode={authMode}
          setAuthMode={handleSwitchAuthMode}
          otpStep={otpStep}
          setOtpStep={setOtpStep}
          otp={otp}
          setOtp={(val) => {
            setOtp(val)
            if (activeError) {
              setLocalValidationError(null)
              clearError()
            }
          }}
          resendCooldown={resendCooldown}
          handleResendOtp={handleResendOtp}
          isSendingOtp={isSendingOtp}
          isLoggingIn={isLoggingIn}
          activeError={activeError}
          otpNotice={otpNotice}
          onPasswordSubmit={handlePasswordSubmit}
          onRequestOtp={handleRequestOtp}
          onVerifyOtpSubmit={handleVerifyOtpSubmit}
          onForgotPasswordClick={() => setIsForgotPasswordOpen(true)}
          onSwitchToRegister={() => {
            setPageView('register')
            setLocalValidationError(null)
            clearError()
          }}
        />
      ) : (
        <RegistrationForm
          onSwitchToLogin={() => {
            setPageView('login')
            setLocalValidationError(null)
            clearError()
          }}
          onRegistrationSuccess={(registeredContact) => {
            setPageView('login')
            setAuthMode('password')
            setContact(registeredContact)
            setOtpNotice('Registration completed! You can now sign in with your password.')
          }}
        />
      )}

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
            setOtpNotice('Password updated successfully. Please sign in with your new credentials.')
          }}
        />
      )}
    </AuthLayout>
  )
}
