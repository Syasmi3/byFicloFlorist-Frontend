import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthShell from '../components/auth/AuthShell'
import OtpForm from '../components/auth/OtpForm'
import {
  FormAlert,
  GradientButton,
  PasswordField,
  SuccessBadge,
  TextField,
} from '../components/auth/AuthFields'
import { authService } from '../services/authService'
import { validateConfirm, validateEmail, validatePassword } from '../utils/validators'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState('email') // email | otp | reset | success
  const [email, setEmail] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [passwords, setPasswords] = useState({ password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleEmail = async (event) => {
    event.preventDefault()
    const error = validateEmail(email)
    setErrors({ email: error })
    if (error) return

    setFormError('')
    setLoading(true)
    try {
      await authService.forgotPassword({ email: email.trim() })
      setStep('otp')
    } catch (err) {
      setFormError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (otp) => {
    const result = await authService.verifyOtp({ email: email.trim(), otp, purpose: 'reset' })
    setResetToken(result.resetToken)
    setStep('reset')
  }

  const handleReset = async (event) => {
    event.preventDefault()
    const nextErrors = {
      password: validatePassword(passwords.password),
      confirm: validateConfirm(passwords.password, passwords.confirm),
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    setFormError('')
    setLoading(true)
    try {
      await authService.resetPassword({
        email: email.trim(),
        resetToken,
        password: passwords.password,
      })
      setStep('success')
    } catch (err) {
      setErrors((prev) => ({ ...prev, ...err.fields }))
      setFormError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (step === 'otp') {
    return (
      <AuthShell
        frame="signup"
        title="OTP Verification"
        subtitle="Check your email to see the verification code."
      >
        <OtpForm email={email.trim()} purpose="reset" onSubmit={handleVerify} />
      </AuthShell>
    )
  }

  if (step === 'reset') {
    return (
      <AuthShell
        frame="signin"
        title="Set New Password"
        subtitle="Enter your new password to complete the reset process."
      >
        <form onSubmit={handleReset} noValidate>
          <FormAlert message={formError} />
          <PasswordField
            label="New Password"
            autoComplete="new-password"
            placeholder="Create a strong password"
            hint="At least 8 characters, including letters and numbers."
            value={passwords.password}
            onChange={(event) => {
              setPasswords((prev) => ({ ...prev, password: event.target.value }))
              setErrors((prev) => ({ ...prev, password: '' }))
            }}
            error={errors.password}
          />
          <PasswordField
            label="Confirm New Password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={passwords.confirm}
            onChange={(event) => {
              setPasswords((prev) => ({ ...prev, confirm: event.target.value }))
              setErrors((prev) => ({ ...prev, confirm: '' }))
            }}
            error={errors.confirm}
          />
          <div className="mt-6">
            <GradientButton loading={loading} loadingText="Saving...">
              Next
            </GradientButton>
          </div>
        </form>
      </AuthShell>
    )
  }

  if (step === 'success') {
    return (
      <AuthShell
        frame="signup"
        icon={<SuccessBadge />}
        title="Your Password Successfully Changed"
        subtitle="Sign in to your account with your new password."
      >
        <button
          type="button"
          onClick={() => navigate('/signin', { replace: true })}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-brand-gradient text-base font-bold text-white transition hover:brightness-95"
        >
          Sign In
        </button>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      frame="signin"
      title="Forgot Password ?"
      subtitle="Enter your email to reset your password."
    >
      <form onSubmit={handleEmail} noValidate>
        <FormAlert message={formError} />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="name@gmail.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setErrors({})
          }}
          error={errors.email}
        />
        <div className="mt-6">
          <GradientButton loading={loading} loadingText="Sending code...">
            Submit
          </GradientButton>
        </div>
      </form>
    </AuthShell>
  )
}