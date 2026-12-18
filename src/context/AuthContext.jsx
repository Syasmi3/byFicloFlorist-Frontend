import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AUTH_KEY = 'ficlo_auth'
const VALID_ROLES = new Set(['admin', 'customer'])
const AuthContext = createContext(null)

function isValidSession(data) {
  return Boolean(
    data &&
      typeof data.token === 'string' &&
      data.token.trim() &&
      data.user &&
      VALID_ROLES.has(data.user.role)
  )
}

function readStored() {
  const raw = localStorage.getItem(AUTH_KEY) ?? sessionStorage.getItem(AUTH_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    return isValidSession(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStored)

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key && event.key !== AUTH_KEY) return
      setSession(readStored())
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const value = useMemo(() => {
    const token = session?.token ?? null
    const user = session?.user ?? null
    const role = user?.role ?? null
    const isAuthenticated = Boolean(token && VALID_ROLES.has(role))
    const isAdmin = isAuthenticated && role === 'admin'
    const isCustomer = isAuthenticated && role === 'customer'

    return {
      user,
      token,
      role,
      isAuthenticated,
      isAdmin,
      isCustomer,
      login({ token: nextToken, user: nextUser }, remember = true) {
        if (!isValidSession({ token: nextToken, user: nextUser })) {
          throw new Error('Data sesi login tidak valid.')
        }
        const store = remember ? localStorage : sessionStorage
        localStorage.removeItem(AUTH_KEY)
        sessionStorage.removeItem(AUTH_KEY)
        const nextSession = { token: nextToken, user: nextUser }
        store.setItem(AUTH_KEY, JSON.stringify(nextSession))
        setSession(nextSession)
      },
      // Perbarui data user (nama/foto profil) tanpa login ulang, di storage yang sama.
      updateUser(nextUser) {
        setSession((current) => {
          if (!current) return current
          const next = { ...current, user: { ...current.user, ...nextUser } }
          if (!isValidSession(next)) return current
          const store = localStorage.getItem(AUTH_KEY) ? localStorage : sessionStorage
          store.setItem(AUTH_KEY, JSON.stringify(next))
          return next
        })
      },
      logout() {
        localStorage.removeItem(AUTH_KEY)
        sessionStorage.removeItem(AUTH_KEY)
        setSession(null)
      },
    }
  }, [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}