import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
// Ganti file ini dengan foto buket dari Figma (nama file sama) bila sudah diekspor.
import bouquetPhoto from '../../assets/admin/login-bouquet.jpg'
import { useAuth } from '../../context/AuthContext'
import { loginAdmin } from '../../services/adminAuth'

const inputClass =
  'h-16 w-full rounded-lg border-2 border-[#EFD3DC] bg-white px-6 text-lg text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-spring-green'

function SproutIcon() {
  return (
    <svg viewBox="0 0 32 32" className="h-10 w-10 shrink-0 text-spring-green" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M16 28V14M16 14c0-5 3-8 9-8 0 6-3 9-9 8ZM16 18c0-4-3-6-8-6 0 5 3 7 8 6ZM10 28h12" />
    </svg>
  )
}

function EyeIcon({ open }) {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {!open && <path d="M4 4l16 16" />}
    </svg>
  )
}

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAdmin, isCustomer } = useAuth()
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Admin yang sudah masuk langsung diarahkan ke dashboard; pelanggan diarahkan ke halaman pelanggan.
  if (isAdmin) return <Navigate to="/admin/dashboard" replace />
  if (isCustomer) return <Navigate to="/" replace />

  async function handleLogin(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')
    if (!email || !password) {
      setMessage('Isi email dan kata sandi admin.')
      return
    }

    setLoading(true)
    setMessage('')
    try {
      const session = await loginAdmin({ email, password })
      if (!session?.token || session.user?.role !== 'admin') {
        setMessage('Akun ini tidak memiliki akses admin.')
        return
      }
      login(session, formData.get('remember') === 'on')
      const from = location.state?.from?.pathname
      navigate(from && from.startsWith('/admin') && from !== '/admin/login' ? from : '/admin/dashboard', { replace: true })
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Login admin gagal.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen items-center gap-10 bg-[#FCF6F3] px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:px-16 xl:px-24">
      <section aria-label="Cerita by.Ficlo" className="relative isolate hidden min-h-[640px] overflow-hidden rounded-2xl lg:block lg:h-[calc(100vh-48px)] lg:max-h-[860px]">
        <img src={bouquetPhoto} alt="Buket bunga by.Ficlo" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        {/* lapisan terang di atas foto supaya tulisan tetap terbaca */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-3/5 bg-gradient-to-b from-[#FCF6F3]/90 via-[#FCF6F3]/60 to-transparent" />
        <div className="px-12 pt-12">
          <p className="text-sm tracking-[0.12em] text-brand-green">A LITTLE LOVE, IN EVERY STEM</p>
          <p className="mt-5 max-w-xl font-display text-5xl italic leading-[1.05] text-raspberry 2xl:text-7xl">Bunga untuk setiap cerita hatimu.</p>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-brand-green">
            Dari sapaan kecil hingga momen istimewa, biarkan bunga menyampaikan rasanya.
          </p>
        </div>
        <div className="absolute inset-x-8 bottom-8 flex items-center gap-5 rounded-lg bg-[#FCF6F3]/95 px-8 py-5 shadow-sm">
          <SproutIcon />
          <div>
            <p className="font-display text-2xl italic text-brand-green">Made with love, just for you.</p>
            <p className="mt-1 text-[15px] text-neutral-500">Bunga pilihan · Dirangkai dengan hati · Dikirim penuh cinta</p>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[560px]">
        <Link to="/" className="mb-10 inline-block text-[15px] font-semibold text-spring-green hover:underline lg:hidden">← Kembali ke beranda</Link>
        <p className="text-base tracking-wide text-brand-green">ADMIN PANEL · BY.FICLO</p>
        <h1 className="mt-4 font-display text-6xl italic leading-tight text-raspberry sm:text-7xl">Login Admin</h1>
        <p className="mt-5 text-lg text-neutral-500">Masuk untuk mengelola katalog dan informasi produk by.ficlo.</p>

        {message && (
          <p role="alert" className="mt-6 rounded-lg border border-[#F3BFD0] bg-blush px-5 py-3 text-[15px] font-medium text-raspberry">
            {message}
          </p>
        )}

        <form onSubmit={handleLogin} noValidate className="mt-8">
          <label htmlFor="admin-email" className="block text-lg font-medium text-neutral-900">Alamat email</label>
          <input id="admin-email" name="email" type="email" autoComplete="username" placeholder="email admin" className={`${inputClass} mt-3`} />

          <label htmlFor="admin-password" className="mt-7 block text-lg font-medium text-neutral-900">Kata sandi</label>
          <div className="relative mt-3">
            <input
              id="admin-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              className={`${inputClass} pr-16`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-800"
            >
              <EyeIcon open={showPassword} />
            </button>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <label className="flex cursor-pointer items-center gap-3 text-[17px] text-neutral-500">
              <input type="checkbox" name="remember" className="h-5 w-5 rounded accent-spring-green" />
              Ingat saya
            </label>
            <Link to="/forgot-password" className="text-[17px] text-raspberry underline underline-offset-4 hover:brightness-90">
              Lupa kata sandi?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-8 h-16 w-full rounded-2xl bg-gradient-to-r from-[#636D45] via-[#A9B86A] via-45% to-[#F4D4DD] text-2xl font-bold text-white transition hover:brightness-105 disabled:opacity-70"
          >
            {loading ? 'Memeriksa akun...' : 'Masuk Sebagai Admin'}
          </button>
        </form>
      </section>
    </main>
  )
}
