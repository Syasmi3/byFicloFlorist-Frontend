import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import AuthShell from '../components/auth/AuthShell'
import {
  Divider,
  FormAlert,
  GoogleButton,
  GradientButton,
  PasswordField,
  TextField,
} from '../components/auth/AuthFields'
import { useAuth } from '../context/AuthContext'
import { FEATURES } from '../config/features'
import { authService, GOOGLE_ERROR_MESSAGES, startGoogleAuth } from '../services/authService'
import { validateEmail } from '../utils/validators'

function safeCustomerRedirect(target) {
  const pathname = typeof target === 'string' ? target : target?.pathname ?? '/'
  return pathname.startsWith('/admin') ? '/' : target
}

export default function SignInPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAdmin, isCustomer } = useAuth()
  const [form, setForm] = useState({ email: '', password: '', remember: true })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(() => {
    const code = new URLSearchParams(location.search).get('google_error')
    return code ? GOOGLE_ERROR_MESSAGES[code] ?? GOOGLE_ERROR_MESSAGES.failed : ''
  })
  const [loading, setLoading] = useState(false)

  const redirectTo = safeCustomerRedirect(location.state?.from ?? '/')

  if (isAdmin) return <Navigate to="/admin/dashboard" replace />
  if (isCustomer) return <Navigate to={redirectTo} replace />

  const setField = (name) => (event) => {
    setForm((prev) => ({ ...prev, [name]: event.target.value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {
      email: validateEmail(form.email),
      password: form.password ? '' : 'Password is required.',
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    setFormError('')
    setLoading(true)
    try {
      const result = await authService.login({
        email: form.email.trim(),
        password: form.password,
      })
      if (!result?.token || !result.user?.role) {
        throw new Error('Respons login tidak berisi sesi pengguna yang valid.')
      }
      login(result, form.remember)
      navigate(
        result.user.role === 'admin' ? '/admin/dashboard' : redirectTo,
        { replace: true }
      )
    } catch (err) {
      setFormError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = () => {
    setFormError('')
    try {
      startGoogleAuth()
    } catch (err) {
      setFormError(err.message)
    }
  }

  return (
    <AuthShell
      frame="signin"
      title="Sign In"
      subtitle="Good to see you back. Come on in to find your favorite flowers and continue your beautiful story."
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
          autoComplete="current-password"
          placeholder="Enter your password"
          value={form.password}
          onChange={setField('password')}
          error={errors.password}
        />

        <div className="mt-3 flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 font-medium text-neutral-700">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, remember: event.target.checked }))
              }
              className="h-4 w-4 accent-spring-green"
            />
            Remember me
          </label>
          <Link
            to="/forgot-password"
            className="font-bold text-spring-green underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <div className="mt-6">
          <GradientButton loading={loading} loadingText="Signing in...">
            Sign In
          </GradientButton>
        </div>

        {FEATURES.googleAuth && (
          <>
            <Divider>Or continue with</Divider>
            <GoogleButton label="Sign in with Google" onClick={handleGoogleSignIn} />
          </>
        )}

        <p className="mt-5 text-center text-sm font-medium text-neutral-700">
          Don’t have an account yet?{' '}
          <Link
            to="/signup"
            state={location.state}
            className="font-bold text-spring-green underline-offset-4 hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}