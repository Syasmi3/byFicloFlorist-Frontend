import { useEffect, useState } from 'react'
import { authService, MOCK_OTP, OTP_LENGTH } from '../../services/authService'
import { USE_MOCK } from '../../config/features'
import { FormAlert, GradientButton, OtpInput } from './AuthFields'

const RESEND_SECONDS = 60

export default function OtpForm({ email, purpose, onSubmit }) {
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)
  const [cooldown, setCooldown] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setInfo('')
    if (otp.length < OTP_LENGTH) {
      setError(`Please enter the ${OTP_LENGTH}-digit code.`)
      return
    }
    setError('')
    setLoading(true)
    try {
      await onSubmit(otp)
    } catch (err) {
      setError(err.message)
      setOtp('')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setInfo('')
    try {
      await authService.resendOtp({ email, purpose })
      setOtp('')
      setCooldown(RESEND_SECONDS)
      setInfo('A new code has been sent to your email.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormAlert message={error} />
      <FormAlert message={info} tone="success" />
      {USE_MOCK && (
        <p className="mb-4 rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-brand-green">
          Demo mode: use code {MOCK_OTP}
        </p>
      )}

      <OtpInput length={OTP_LENGTH} value={otp} onChange={setOtp} hasError={Boolean(error)} />

      <div className="mt-6">
        <GradientButton loading={loading} loadingText="Verifying...">
          Verify
        </GradientButton>
      </div>

      <p className="mt-4 text-center text-sm font-medium text-neutral-700">
        Didn’t receive the code?{' '}
        {cooldown > 0 ? (
          <span className="font-bold text-neutral-500">Resend in {cooldown}s</span>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            className="font-bold text-spring-green underline-offset-4 hover:underline"
          >
            Resend Code
          </button>
        )}
      </p>
    </form>
  )
}