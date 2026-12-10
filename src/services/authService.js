import api, { ApiError, toApiError } from './api'
import { USE_MOCK } from '../config/features'

/*
 * KONTRAK API (disepakati dengan backend), semua di bawah /api/v1/auth
 *
 * POST /register         { email, password }                -> 201 { message }
 * POST /verify-otp       { email, otp, purpose }            -> 200 { data: { token, user } }       purpose = "register"
 *                                                           -> 200 { data: { resetToken } }        purpose = "reset"
 * POST /resend-otp       { email, purpose }                 -> 200 { message }
 * POST /login            { email, password }                -> 200 { data: { token, user } }
 * POST /forgot-password  { email }                          -> 200 { message }  (selalu 200, anti user-enumeration)
 * POST /reset-password   { email, resetToken, password }    -> 200 { message }
 *
 * Error: { status: "fail", message, code?, errors?: [{ field, message }] }
 * user : { id, email, role }  role = "customer" | "admin"
 */

export const MOCK_OTP = '12345'
const OTP_LENGTH = 5
const USERS_KEY = 'ficlo_mock_users'

const wait = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms))
const normalize = (email) => email.trim().toLowerCase()

const readUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) ?? {}
  } catch {
    return {}
  }
}
const writeUsers = (users) =>
  localStorage.setItem(USERS_KEY, JSON.stringify(users))

const publicUser = (user) => ({ id: user.id, email: user.email, role: user.role })

/* ---------------- MOCK (hanya untuk develop tanpa backend) ---------------- */

const mockAuth = {
  async register({ email, password }) {
    await wait()
    const users = readUsers()
    const key = normalize(email)
    if (users[key]?.verified) {
      throw new ApiError('This email is already registered. Please sign in.', {
        status: 409,
        fields: { email: 'This email is already registered.' },
      })
    }
    users[key] = {
      id: users[key]?.id ?? crypto.randomUUID(),
      email: key,
      password,
      role: 'customer',
      verified: false,
    }
    writeUsers(users)
    return { message: 'Verification code sent.' }
  },

  async verifyOtp({ email, otp, purpose }) {
    await wait()
    if (otp !== MOCK_OTP) {
      throw new ApiError('The code is incorrect or has expired.', { status: 400 })
    }
    const users = readUsers()
    const key = normalize(email)
    if (purpose === 'register') {
      const user = users[key]
      if (!user) throw new ApiError('Account not found.', { status: 404 })
      user.verified = true
      writeUsers(users)
      return { token: `mock-token-${user.id}`, user: publicUser(user) }
    }
    return { resetToken: `mock-reset-${key}` }
  },

  async resendOtp() {
    await wait(400)
    return { message: 'A new code has been sent.' }
  },

  async login({ email, password }) {
    await wait()
    const user = readUsers()[normalize(email)]
    if (!user || !user.verified || user.password !== password) {
      throw new ApiError('Incorrect email or password.', { status: 401 })
    }
    return { token: `mock-token-${user.id}`, user: publicUser(user) }
  },

  async forgotPassword() {
    await wait()
    return { message: 'If the email is registered, a code has been sent.' }
  },

  async resetPassword({ email, resetToken, password }) {
    await wait()
    const key = normalize(email)
    if (resetToken !== `mock-reset-${key}`) {
      throw new ApiError('Reset session expired. Please start again.', { status: 400 })
    }
    const users = readUsers()
    if (users[key]) {
      users[key].password = password
      writeUsers(users)
    }
    return { message: 'Password updated.' }
  },
}

/* ---------------- API ASLI ---------------- */

const call = async (request) => {
  try {
    const { data } = await request()
    return data.data ?? data
  } catch (error) {
    throw toApiError(error)
  }
}

const realAuth = {
  register: (payload) => call(() => api.post('/auth/register', payload)),
  verifyOtp: (payload) => call(() => api.post('/auth/verify-otp', payload)),
  resendOtp: (payload) => call(() => api.post('/auth/resend-otp', payload)),
  login: (payload) => call(() => api.post('/auth/login', payload)),
  forgotPassword: (payload) => call(() => api.post('/auth/forgot-password', payload)),
  resetPassword: (payload) => call(() => api.post('/auth/reset-password', payload)),
}

export const authService = USE_MOCK ? mockAuth : realAuth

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

export { OTP_LENGTH }