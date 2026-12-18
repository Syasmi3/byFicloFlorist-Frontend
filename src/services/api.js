import axios from 'axios'

const apiOrigin = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

const api = axios.create({
  baseURL: `${apiOrigin}/api/v1`,
  timeout: 15000,
})

const AUTH_KEY = 'ficlo_auth'

api.interceptors.request.use((config) => {
  const raw = localStorage.getItem(AUTH_KEY) ?? sessionStorage.getItem(AUTH_KEY)
  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      if (typeof parsed?.token === 'string' && parsed.token.trim() && parsed?.user?.role) {
        config.headers.Authorization = `Bearer ${parsed.token}`
      }
    } catch {
    }
  }
  return config
})

export class ApiError extends Error {
  constructor(message, { status, code, fields } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields ?? {}
  }
}

export function toApiError(error) {
  if (error instanceof ApiError) return error
  if (error.code === 'ECONNABORTED') {
    return new ApiError('The server took too long to respond. Please try again.')
  }
  if (!error.response) {
    return new ApiError(
      'Unable to reach the server. Please check your connection and try again.'
    )
  }
  const { status, data } = error.response
  const fields = {}
  if (Array.isArray(data?.errors)) {
    data.errors.forEach((item) => {
      if (item.field) fields[item.field] = item.message
    })
  }
  return new ApiError(data?.message ?? 'Something went wrong. Please try again.', {
    status,
    code: data?.code,
    fields,
  })
}

export default api