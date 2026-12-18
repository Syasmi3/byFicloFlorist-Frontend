import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthShell from '../components/auth/AuthShell'
import OtpForm from '../components/auth/OtpForm'
import {
  Divider,
  FormAlert,
  GoogleButton,
  GradientButton,
  PasswordField,
  SuccessBadge,
  TextField,
} from '../components/auth/AuthFields'
import { useAuth } from '../context/AuthContext'
import { FEATURES } from '../config/features'
import { authService, startGoogleAuth } from '../services/authService'
import { validateConfirm, validateEmail, validatePassword } from '../utils/validators'

export default function SignUpPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAdmin, isCustomer } = useAuth()
  const [step, setStep] = useState('form') // form | otp | success
  const [form, setForm] = useState({ email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const rawFrom = location.state?.from
  const fromPath = typeof rawFrom === 'string' ? rawFrom : rawFrom?.pathname ?? '/'
  const safeFrom = fromPath.startsWith('/admin') ? '/' : (rawFrom ?? '/')

  if (isAdmin) return <Navigate to="/admin/dashboard" replace />
  if (isCustomer && step !== 'success') return <Navigate to={safeFrom} replace />

  const setField = (name) => (event) => {
    setForm((prev) => ({ ...prev, [name]: event.target.value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      confirm: validateConfirm(form.password, form.confirm),
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    setFormError('')
    setLoading(true)
    try {
      await authService.register({ email: form.email.trim(), password: form.password })
      setStep('otp')
    } catch (err) {
      setErrors((prev) => ({ ...prev, ...err.fields }))
      setFormError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async (otp) => {
    const result = await authService.verifyOtp({
      email: form.email.trim(),
      otp,
      purpose: 'register',
    })
    if (!result?.token || !result.user?.role) {
      throw new Error('Respons verifikasi tidak berisi sesi pengguna yang valid.')
    }
    login(result, true)
    setStep('success')
  }

  const handleGoogleSignUp = () => {
    setFormError('')
    try {
      startGoogleAuth()
    } catch (err) {
      setFormError(err.message)
    }
  }

  if (step === 'otp') {
    return (
      <AuthShell
        frame="signup"
        title="OTP Verification"
        subtitle="Check your email to see the verification code."
      >
        <OtpForm email={form.email.trim()} purpose="register" onSubmit={handleVerify} />
      </AuthShell>
    )
  }

  if (step === 'success') {
    return (
      <AuthShell
        frame="signup"
        icon={<SuccessBadge />}
        title="Your Account Successfully Created"
        subtitle="Let’s start your order."
      >
        <button
          type="button"
          onClick={() => navigate(location.state?.from ?? '/catalog', { replace: true })}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-brand-gradient text-base font-bold text-white transition hover:brightness-95"
        >
          Next
        </button>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      frame="signup"
      title="Sign Up"
      subtitle="Create an account and save your favorite flowers. Your next special moment begins here."
    >
      <form onSubmit={handleSubmit} noValidate>
        <FormAlert message={formError} />
        <TextField
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="name@gmail.com"
          value={form.email}
          onChange={setField('email')}
          error={errors.email}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          hint="At least 8 characters, including letters and numbers."
          value={form.password}
          onChange={setField('password')}
          error={errors.password}
        />
        <PasswordField
          label="Confirm Password"
          name="confirm"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={form.confirm}
          onChange={setField('confirm')}
          error={errors.confirm}
        />

        <div className="mt-6">
          <GradientButton loading={loading} loadingText="Creating account...">
            Sign Up
          </GradientButton>
        </div>

        {FEATURES.googleAuth && (
          <>
            <Divider>Or sign up with</Divider>
            <GoogleButton label="Sign up with Google" onClick={handleGoogleSignUp} />
          </>
        )}

        <p className="mt-5 text-center text-sm font-medium text-neutral-700">
          Already have an account?{' '}
          <Link
            to="/signin"
            state={location.state}
            className="font-bold text-spring-green underline-offset-4 hover:underline"
          >
            Sign In
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}