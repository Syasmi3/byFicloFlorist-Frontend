import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../../assets/logo.png'
import {
  FormAlert,
  GradientButton,
  PasswordField,
  TextField,
} from '../../components/auth/AuthFields'
import { useAuth } from '../../context/AuthContext'
import {
  DEMO_ADMIN_EMAIL,
  DEMO_ADMIN_PASSWORD,
  verifyAdminCredentials,
} from '../../services/adminAuth'

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [message, setMessage] = useState('')

  function handleLogin(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '')
    const password = String(formData.get('password') ?? '')

    if (!verifyAdminCredentials(email, password)) {
      setMessage('Email atau kata sandi akun demo tidak sesuai.')
      return
    }

    login(
      {
        token: `demo-admin-${Date.now()}`,
        user: { id: 'demo-admin', email: DEMO_ADMIN_EMAIL, role: 'admin' },
      },
      formData.get('remember') === 'on'
    )
    navigate('/admin/dashboard', { replace: true })
  }

  return (
    <main className="grid min-h-screen items-center bg-ivory px-4 py-6 sm:px-8 lg:grid-cols-2 lg:gap-10 lg:px-12">
      <section
        aria-label="Cerita by.Ficlo"
        className="relative hidden min-h-[620px] overflow-hidden rounded-2xl bg-blush p-10 lg:flex lg:flex-col lg:justify-between"
      >
        <img src={logo} alt="by.Ficlo Bouquet & Dekorasi" className="relative z-10 h-14 w-fit rounded-xl bg-white p-2" />
        <div className="relative z-10 max-w-md">
          <p className="text-xs font-semibold tracking-widest text-brand-green">A LITTLE LOVE, IN EVERY STEM</p>
          <p className="mt-4 font-display text-5xl italic leading-tight text-raspberry">
            Bunga untuk setiap cerita hatimu.
          </p>
          <p className="mt-4 text-sm leading-6 text-brand-green">
            Dari sapaan kecil hingga momen istimewa, biarkan bunga menyampaikan rasanya.
          </p>
        </div>
        <p className="relative z-10 rounded-xl bg-white px-5 py-4 font-display text-xl italic text-spring-green">
          Made with love, just for you.
        </p>
      </section>

      <section className="mx-auto w-full max-w-[460px] rounded-2xl border border-moss bg-white px-5 py-8 shadow-sm sm:px-10 sm:py-10">
        <Link to="/" aria-label="Kembali ke beranda" className="mb-8 inline-flex items-center gap-3">
          <img src={logo} alt="" className="h-12 w-auto" />
          <span className="text-sm font-semibold text-spring-green">Kembali ke beranda</span>
        </Link>
        <p className="text-[10px] font-semibold tracking-widest text-brand-green">ADMIN PANEL · BY.FICLO</p>
        <h1 className="mt-2 font-display text-4xl italic text-raspberry sm:text-5xl">Login Admin</h1>
        <p className="mt-3 text-sm leading-6 text-neutral-600">
          Masuk untuk mengelola katalog dan informasi produk by.Ficlo.
        </p>

        <div className="mt-6 rounded-xl border border-leaf bg-sage px-4 py-3 text-xs leading-relaxed text-brand-green">
          <p className="font-semibold">Akun demo untuk uji coba</p>
          <p className="mt-1">Email: {DEMO_ADMIN_EMAIL}</p>
          <p>Kata sandi: {DEMO_ADMIN_PASSWORD}</p>
        </div>
        <FormAlert message={message} />

        <form onSubmit={handleLogin} className="mt-5">
          <TextField
            label="Alamat email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="email admin"
            required
          />
          <PasswordField
            label="Kata sandi"
            name="password"
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
            required
          />
          <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-neutral-600">
            <input type="checkbox" name="remember" className="h-4 w-4 accent-spring-green" />
            Ingat saya
          </label>
          <div className="mt-5">
            <GradientButton>
              Masuk Sebagai Admin
            </GradientButton>
          </div>
        </form>
      </section>
    </main>
  )
}
