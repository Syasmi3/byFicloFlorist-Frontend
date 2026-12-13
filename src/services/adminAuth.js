export const DEMO_ADMIN_EMAIL = 'admin@ficlo.test'
export const DEMO_ADMIN_PASSWORD = 'FicloAdmin123!'

export function verifyAdminCredentials(email, password) {
  return (
    email.trim().toLowerCase() === DEMO_ADMIN_EMAIL &&
    password === DEMO_ADMIN_PASSWORD
  )
}
