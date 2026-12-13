import { Link } from 'react-router-dom'

export default function AdminForbiddenPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ivory px-4 py-8">
      <section
        aria-labelledby="forbidden-title"
        className="w-full max-w-[560px] rounded-2xl border border-moss bg-white px-6 py-10 text-center shadow-lg sm:px-10 sm:py-12"
      >
        <p className="font-display text-7xl leading-none text-blush sm:text-8xl">403</p>
        <h1 id="forbidden-title" className="mt-3 font-display text-3xl font-bold italic text-raspberry">
          Akses ditolak (403)
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-neutral-600 sm:text-base">
          Halaman ini khusus admin by.Ficlo. Akun pelanggan tidak memiliki akses ke panel admin.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className="inline-flex min-h-11 items-center justify-center rounded-full bg-raspberry px-6 text-sm font-semibold text-white transition hover:brightness-95">
            Kembali ke Beranda
          </Link>
          <Link to="/admin/login" className="inline-flex min-h-11 items-center justify-center rounded-full border border-raspberry px-6 text-sm font-semibold text-raspberry hover:bg-blush">
            Login Admin
          </Link>
        </div>
      </section>
    </main>
  )
}
