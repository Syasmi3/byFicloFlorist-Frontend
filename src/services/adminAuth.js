import api, { toApiError } from './api'

export async function loginAdmin(credentials) {
  try {
    const { data } = await api.post('/auth/admin/login', credentials)
    return data.data ?? data
  } catch (error) {
    throw toApiError(error)
  }
}
