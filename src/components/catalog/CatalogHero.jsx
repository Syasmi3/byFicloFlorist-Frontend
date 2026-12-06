import { Link } from 'react-router-dom'

export default function CatalogHero() {
  return (
    <header className="mx-auto max-w-[1188px] px-4 pt-5 sm:px-6 sm:pt-7">
      <nav aria-label="Breadcrumb" className="text-[11px] text-[#6b7355] sm:text-xs">
        <Link to="/" className="hover:text-raspberry">Home</Link>
        <span aria-hidden="true" className="px-2">/</span>
        <span aria-current="page">Katalog</span>
      </nav>
      <h1 className="mt-2 font-display text-3xl font-bold italic text-[#4b5232] sm:text-4xl">
        Katalog Bunga
      </h1>
      <p className="mt-1 text-xs text-[#6b7355] sm:text-sm">
        Pilih buket favoritmu, lalu pesan dalam hitungan menit.
      </p>
    </header>
  )
}
