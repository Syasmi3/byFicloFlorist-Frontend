import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// Tampil saat akun pelanggan membuka /admin/*.
export default function AdminForbiddenPage() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  function switchAccount() {
    // keluar dari akun pelanggan dulu, lalu ke login admin
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <main className="min-h-screen bg-[#FCF6F3] px-4 py-8 sm:px-12">
      <Link to="/" className="font-display text-4xl italic text-raspberry sm:text-5xl">by.Ficlo</Link>
      <div className="flex min-h-[calc(100vh-160px)] items-center justify-center">
        <section
          aria-labelledby="forbidden-title"
          className="w-full max-w-[740px] rounded-[40px] border border-[#F3E2E6] bg-white px-6 py-14 text-center shadow-xl sm:px-16 sm:py-20"
        >
          <p className="font-display text-8xl font-bold leading-none text-[#F0C4D1] sm:text-9xl" aria-hidden="true">403</p>
          <h1 id="forbidden-title" className="mt-6 font-display text-5xl italic text-raspberry">Akses ditolak</h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-neutral-500">
            Halaman ini khusus admin by.ficlo. Akun yang sedang masuk terdaftar sebagai pelanggan, jadi tidak bisa membuka dashboard admin.
          </p>
          <p className="mx-auto mt-5 w-fit rounded-2xl bg-[#FCEFD3] px-6 py-3 text-[17px] text-[#8A5A0B]">
            Butuh akses admin? Hubungi pemilik by.ficlo.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
            <Link to="/" className="inline-flex h-14 items-center justify-center rounded-full bg-raspberry px-9 text-lg font-semibold text-white transition hover:brightness-95">
              Kembali ke Beranda
            </Link>
            <button
              type="button"
              onClick={switchAccount}
              className="inline-flex h-14 items-center justify-center rounded-full border-2 border-raspberry px-9 text-lg font-semibold text-raspberry transition hover:bg-blush"
            >
              Masuk dengan akun admin
            </button>
          </div>
        </section>
      </div>
    </main>
  )
}
