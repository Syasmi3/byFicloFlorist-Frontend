import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authService } from '../services/authService'

// Halaman tujuan setelah login Google.
// Backend mengirim token lewat alamat: /auth/google/callback#token=...
export default function GoogleCallbackPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [error, setError] = useState('')
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    const params = new URLSearchParams(window.location.hash.slice(1))
    const token = params.get('token')
    // Hapus token dari address bar supaya tidak tersalin atau tersimpan di riwayat.
    window.history.replaceState(null, '', window.location.pathname)

    if (!token) {
      navigate('/signin?google_error=invalid', { replace: true })
      return
    }

    authService
      .meWithToken(token)
      .then((data) => {
        const user = data?.user
        if (!user?.role) throw new Error('Data akun tidak lengkap.')
        login({ token, user }, true)
        navigate(user.role === 'admin' ? '/admin/dashboard' : '/', { replace: true })
      })
      .catch((err) => setError(err.message || 'Login Google gagal.'))
  }, [login, navigate])

  return (
    <main className="flex min-h-screen items-center justify-center px-6 text-center">
      {error ? (
        <div>
          <p className="font-semibold text-rose-700">{error}</p>
          <Link to="/signin" className="mt-3 inline-block font-bold text-spring-green underline">
            Kembali ke Sign In
          </Link>
        </div>
      ) : (
        <p className="text-neutral-600">Sedang masuk dengan Google...</p>
      )}
    </main>
  )
}
