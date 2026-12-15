import api, { toApiError } from './api'

// Profil akun yang sedang masuk (pelanggan maupun admin).
const call = async (operation) => {
  try {
    const { data } = await operation()
    return data?.data?.user ?? data?.user
  } catch (error) {
    throw toApiError(error)
  }
}

export const profileService = {
  me: () => call(() => api.get('/auth/me')),
  /** { name, phone } -> user */
  update: (payload) => call(() => api.patch('/auth/me', payload)),
  /** File JPG/PNG/WEBP maks. 2 MB -> user */
  uploadAvatar: (file) => {
    const form = new FormData()
    form.append('avatar', file)
    return call(() => api.post('/auth/me/avatar', form))
  },
  removeAvatar: () => call(() => api.delete('/auth/me/avatar')),
}

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024
export const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp']
