import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import CatalogProductCard from '../components/catalog/CatalogProductCard'
import FilterSidebar from '../components/catalog/FilterSidebar'
import Pagination from '../components/catalog/Pagination'
import { useAuth } from '../context/AuthContext'
import { CATALOG_CATEGORIES } from '../data/catalog'
import { SORT_OPTIONS } from '../data/allProducts'
import { EMPTY_QUERY, PAGE_SIZE, getProducts } from '../services/productService'
import PublicCatalogPage from './PublicCatalogPage'

const CATEGORY_TABS = [
  { key: 'all', label: 'Semua' },
  ...CATALOG_CATEGORIES.filter((c) => c.key !== 'all'),
  { key: 'graduation-bouquet', label: 'Buket Wisuda' },
]

const VALID_CATEGORY_KEYS = new Set(CATEGORY_TABS.map((c) => c.key))
const FILTER_KEYS = ['flowerType', 'occasion', 'color', 'recipient', 'size', 'availability']

function SkeletonGrid() {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="h-80 animate-pulse rounded-2xl border border-[#F0CFD6] bg-white/70" />
      ))}
    </ul>
  )
}

export default function CatalogPage() {
  const { isCustomer, isAdmin } = useAuth()
  if (isAdmin) return <Navigate to="/admin/dashboard" replace />
  if (!isCustomer) return <PublicCatalogPage />
  return <CustomerCatalogPage />
}

function CustomerCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const rawCategory = searchParams.get('category')
  const urlCategory = VALID_CATEGORY_KEYS.has(rawCategory) ? rawCategory : 'all'

  const [query, setQuery] = useState(() => ({
    ...EMPTY_QUERY,
    category: urlCategory,
  }))
  const [prevUrlCategory, setPrevUrlCategory] = useState(urlCategory)
  const [searchText, setSearchText] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const resultsRef = useRef(null)

  if (urlCategory !== prevUrlCategory) {
    setPrevUrlCategory(urlCategory)
    setQuery((prev) => ({ ...prev, category: urlCategory, page: 1 }))
  }

  const request = useMemo(() => ({ query, reloadKey }), [query, reloadKey])
  const [settled, setSettled] = useState({ request: null, data: null, error: '' })

  useEffect(() => {
    let cancelled = false
    getProducts(request.query)
      .then((data) => {
        if (!cancelled) setSettled({ request, data, error: '' })
      })
      .catch((error) => {
        if (!cancelled) {
          setSettled((prev) => ({ request, data: prev.data, error: error.message }))
        }
      })
    return () => {
      cancelled = true
    }
  }, [request])

  const result = settled.data
  const errorMessage = settled.error
  let status = 'ready'
  if (settled.request !== request) status = 'loading'
  else if (settled.error) status = 'error'

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery((prev) =>
        prev.search === searchText ? prev : { ...prev, search: searchText, page: 1 }
      )
    }, 350)
    return () => clearTimeout(timer)
  }, [searchText])

  const toggleFilter = useCallback((group, value) => {
    setQuery((prev) => {
      const selected = prev[group] ?? []
      return {
        ...prev,
        [group]: selected.includes(value)
          ? selected.filter((item) => item !== value)
          : [...selected, value],
        page: 1,
      }
    })
  }, [])

  const setCategory = useCallback(
    (category) => {
      const nextCategory = VALID_CATEGORY_KEYS.has(category) ? category : 'all'
      setQuery((prev) => ({ ...prev, category: nextCategory, page: 1 }))
      setPrevUrlCategory(nextCategory)
      const next = new URLSearchParams(searchParams)
      if (nextCategory === 'all') next.delete('category')
      else next.set('category', nextCategory)
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams]
  )

  const handlePriceChange = useCallback(({ minPrice, maxPrice }) => {
    setQuery((prev) =>
      prev.minPrice === minPrice && prev.maxPrice === maxPrice
        ? prev
        : { ...prev, minPrice, maxPrice, page: 1 }
    )
  }, [])

  const setSort = (sort) => setQuery((prev) => ({ ...prev, sort, page: 1 }))

  const clearAll = () => {
    setSearchText('')
    setQuery({ ...EMPTY_QUERY })
    setPrevUrlCategory('all')
    if (searchParams.has('category')) {
      const next = new URLSearchParams(searchParams)
      next.delete('category')
      setSearchParams(next, { replace: true })
    }
  }

  const goToPage = (page) => {
    setQuery((prev) => ({ ...prev, page }))
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const hasActive =
    query.category !== 'all' ||
    query.search !== '' ||
    query.minPrice !== '' ||
    query.maxPrice !== '' ||
    FILTER_KEYS.some((key) => (query[key] ?? []).length > 0)

  const total = result?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <main className="min-h-[60vh] bg-ivory pb-14 pt-4 sm:pt-5">
      <div className="mx-auto max-w-[1280px] px-4 md:px-12 xl:px-[70px]">
        <nav aria-label="Breadcrumb" className="text-xs font-medium text-[#8a8580]">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link to="/" className="hover:text-raspberry">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link to="/orders" className="hover:text-raspberry">My Orders</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-semibold text-[#4A5034]">Katalog</li>
          </ol>
        </nav>

        <header className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold italic leading-tight text-[#4A5034] sm:text-[38px]">
              Katalog Bunga
            </h1>
            <p className="mt-1 text-xs text-[#7b776e] sm:text-sm">
              Pilih buket favoritmu, lalu pesan dalam hitungan menit.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <label className="relative flex h-10 w-full items-center rounded-xl border border-[#EBE2D8] bg-white px-3.5 focus-within:border-spring-green sm:w-64">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="mr-2 h-4 w-4 shrink-0 text-[#8a8580]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m16.5 16.5 4 4" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Cari buket, bunga, atau warna..."
                aria-label="Cari produk"
                className="w-full min-w-0 bg-transparent text-xs text-[#2e3222] outline-none placeholder:text-[#9a958c]"
              />
            </label>

            <label className="flex h-10 items-center gap-1.5 rounded-xl border border-[#EBE2D8] bg-white px-3.5 text-xs text-[#4b5232] focus-within:border-spring-green">
              <span className="shrink-0 text-[#6b7355]">Urutkan:</span>
              <select
                value={query.sort}
                onChange={(event) => setSort(event.target.value)}
                className="w-full bg-transparent text-xs font-semibold text-[#2e3222] outline-none sm:w-auto"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </header>

        {/* Pill kategori single-selection */}
        <div
          role="group"
          aria-label="Kategori produk"
          className="mt-4 flex flex-wrap gap-2"
        >
          {CATEGORY_TABS.map((item) => {
            const active = query.category === item.key
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item.key)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-[#4A5034] bg-[#4A5034] text-white'
                    : 'border-[#EBE2D8] bg-white text-[#4A5034] hover:bg-[#f5f7ea]'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-[252px_minmax(0,1fr)] lg:gap-7">
          <div>
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              aria-controls="catalog-filters"
              className="flex h-11 w-full items-center justify-between rounded-xl border border-[#ebe2d8] bg-white px-4 text-sm font-bold text-[#4b5232] lg:hidden"
            >
              <span>Filter</span>
              <span aria-hidden="true">{filtersOpen ? '−' : '+'}</span>
            </button>
            <div
              id="catalog-filters"
              className={`${filtersOpen ? 'mt-3 block' : 'hidden'} lg:mt-0 lg:block`}
            >
              <FilterSidebar
                query={query}
                facets={result?.facets ?? {}}
                onToggle={toggleFilter}
                onCategory={setCategory}
                onPriceChange={handlePriceChange}
                onClear={clearAll}
                hasActive={hasActive}
              />
            </div>
          </div>

          <section ref={resultsRef} aria-label="Daftar produk" className="scroll-mt-28">
            <p className="sr-only" aria-live="polite">
              {status === 'ready'
                ? `Menampilkan ${result.items.length} dari ${total} produk`
                : 'Memuat produk...'}
            </p>

            {status === 'loading' && <SkeletonGrid />}

            {status === 'error' && (
              <div role="alert" className="rounded-2xl border border-raspberry/30 bg-blush px-5 py-6 text-center">
                <p className="text-sm font-semibold text-raspberry sm:text-base">
                  {errorMessage}
                </p>
                <button
                  type="button"
                  onClick={() => setReloadKey((key) => key + 1)}
                  className="mt-4 inline-flex h-10 items-center rounded-xl bg-brand-gradient px-6 text-sm font-bold text-white transition hover:brightness-95"
                >
                  Coba Lagi
                </button>
              </div>
            )}

            {status === 'ready' && result.items.length === 0 && (
              <div className="rounded-2xl border border-[#ebe2d8] bg-white px-5 py-12 text-center">
                <p className="text-base font-semibold text-[#4b5232]">
                  Belum ada buket yang sesuai dengan filter ini.
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-4 text-sm font-bold text-[#b3405b] underline-offset-4 hover:underline"
                >
                  Reset semua filter
                </button>
              </div>
            )}

            {status === 'ready' && result.items.length > 0 && (
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                {result.items.map((product) => (
                  <li key={product.id}>
                    <Link
                      to={`/catalog/${product.id}`}
                      aria-label={`Lihat detail ${product.name}`}
                      className="block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spring-green"
                    >
                      <CatalogProductCard product={product} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {status === 'ready' && (
              <Pagination page={query.page} totalPages={totalPages} onChange={goToPage} />
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
