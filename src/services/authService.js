import api, { ApiError, toApiError } from './api'

export const OTP_LENGTH = 5

const call = async (operation) => {
  try {
    const { data } = await operation()
    return data.data ?? data
  } catch (error) {
    throw toApiError(error)
  }
}

export const authService = {
  register: (payload) => call(() => api.post('/auth/register', payload)),
  verifyOtp: (payload) => call(() => api.post('/auth/verify-otp', payload)),
  resendOtp: (payload) => call(() => api.post('/auth/resend-otp', payload)),
  login: (payload) => call(() => api.post('/auth/login', payload)),
  forgotPassword: (payload) => call(() => api.post('/auth/forgot-password', payload)),
  resetPassword: (payload) => call(() => api.post('/auth/reset-password', payload)),
  meWithToken: (token) =>
    call(() => api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } })),
}

export function startGoogleAuth() {
  const configuredUrl = import.meta.env.VITE_GOOGLE_AUTH_URL
  if (!configuredUrl) {
    throw new ApiError(
      'Login Google belum dikonfigurasi. Hubungi tim backend untuk menyiapkan URL OAuth.'
    )
  }

  let googleAuthUrl
  try {
    googleAuthUrl = new URL(configuredUrl)
  } catch {
    throw new ApiError('URL OAuth Google tidak valid.')
  }

  if (!['http:', 'https:'].includes(googleAuthUrl.protocol)) {
    throw new ApiError('URL OAuth Google harus menggunakan HTTP atau HTTPS.')
  }

  window.location.assign(googleAuthUrl.href)
}

// Pesan untuk ?google_error=... yang dikirim backend saat login Google gagal.
export const GOOGLE_ERROR_MESSAGES = {
  not_configured: 'Login Google belum dikonfigurasi di server.',
  cancelled: 'Login Google dibatalkan.',
  email_unverified: 'Email Google kamu belum terverifikasi.',
  exchange_failed: 'Login Google gagal. Coba lagi sebentar.',
  invalid: 'Sesi login Google tidak valid. Coba lagi.',
  failed: 'Login Google gagal. Coba lagi sebentar.',
}
