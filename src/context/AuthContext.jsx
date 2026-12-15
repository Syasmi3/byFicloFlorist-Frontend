import { createContext, useContext, useMemo, useState } from 'react'

const AUTH_KEY = 'ficlo_auth'
const AuthContext = createContext(null)

function readStored() {
  const raw = localStorage.getItem(AUTH_KEY) ?? sessionStorage.getItem(AUTH_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStored)

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: Boolean(session?.token),
      login({ token, user }, remember = true) {
        const store = remember ? localStorage : sessionStorage
        localStorage.removeItem(AUTH_KEY)
        sessionStorage.removeItem(AUTH_KEY)
        store.setItem(AUTH_KEY, JSON.stringify({ token, user }))
        setSession({ token, user })
      },
      // Perbarui data user (nama/foto profil) tanpa login ulang, di storage yang sama.
      updateUser(nextUser) {
        setSession((current) => {
          if (!current) return current
          const next = { ...current, user: { ...current.user, ...nextUser } }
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
    }),
    [session]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}