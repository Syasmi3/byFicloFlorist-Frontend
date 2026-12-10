import { Link } from 'react-router-dom'
import { SORT_OPTIONS } from '../../data/allProducts'

export default function CatalogHero({ searchText, onSearchChange, sort, onSortChange }) {
  return (
    <header
      className="mx-auto w-full max-w-[1188px] px-4 pt-0 sm:px-6 md:px-[4.5vw] xl:px-0"
      style={{ width: 'calc(100% + (100vw - 100%))' }}
    >
      <nav aria-label="Breadcrumb" className="text-[10px] text-[#6b7355]">
        <Link to="/" className="hover:text-raspberry">Home</Link>
        <span aria-hidden="true" className="px-2">/</span>
        <span aria-current="page">Katalog</span>
      </nav>
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold italic leading-none text-[#4b5232]">
            Katalog Bunga
          </h1>
          <p className="mt-0.5 text-[10px] text-[#6b7355] sm:text-xs">
            Pilih buket favoritmu, lalu pesan dalam hitungan menit.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label>
            <span className="sr-only">Cari produk</span>
            <input
              type="search"
              value={searchText}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Cari buket, bunga, atau warna..."
              className="h-7 w-full rounded-md border border-[#ebe2d8] bg-white px-2.5 text-[10px] outline-none transition focus:border-spring-green focus:ring-2 focus:ring-spring-green/30 sm:w-48"
            />
          </label>
          <label className="flex items-center gap-1.5 text-[10px] text-[#6b7355]">
            <span className="shrink-0">Urutkan:</span>
            <select
              value={sort}
              onChange={(event) => onSortChange(event.target.value)}
              className="h-7 min-w-[116px] rounded-md border border-[#ebe2d8] bg-white px-2 text-[10px] text-[#4b5232] outline-none focus:border-spring-green"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </header>
  )
}
