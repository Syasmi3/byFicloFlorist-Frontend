import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CatalogHero from '../components/catalog/CatalogHero'
import CatalogProductCard from '../components/catalog/CatalogProductCard'
import FilterSidebar from '../components/catalog/FilterSidebar'
import Pagination from '../components/catalog/Pagination'
import { CATALOG_CATEGORIES } from '../data/catalog'
import { SORT_OPTIONS } from '../data/allProducts'
import { EMPTY_QUERY, PAGE_SIZE, getProducts } from '../services/productService'

const FILTER_KEYS = ['flowerType', 'occasion', 'color', 'recipient', 'availability']

function SkeletonGrid() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="h-72 animate-pulse rounded-xl border-2 border-[#F4CBD3] bg-white/70" />
      ))}
    </ul>
  )
}

export default function CatalogPage() {
  const [searchParams] = useSearchParams()
  const initialCategory = searchParams.get('category')

  const [query, setQuery] = useState(() => ({
    ...EMPTY_QUERY,
    category: CATALOG_CATEGORIES.some((c) => c.key === initialCategory)
      ? initialCategory
      : 'all',
  }))
  const [searchText, setSearchText] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const resultsRef = useRef(null)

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
      const selected = prev[group]
      return {
        ...prev,
        [group]: selected.includes(value)
          ? selected.filter((item) => item !== value)
          : [...selected, value],
        page: 1,
      }
    })
  }, [])

  const setCategory = (category) => setQuery((prev) => ({ ...prev, category, page: 1 }))
  const setSort = (sort) => setQuery((prev) => ({ ...prev, sort, page: 1 }))

  const clearAll = () => {
    setSearchText('')
    setQuery({ ...EMPTY_QUERY })
  }

  const goToPage = (page) => {
    setQuery((prev) => ({ ...prev, page }))
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const hasActive =
    query.category !== 'all' ||
    query.search !== '' ||
    FILTER_KEYS.some((key) => query[key].length > 0)

  const total = result?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const from = total === 0 ? 0 : (query.page - 1) * PAGE_SIZE + 1
  const to = Math.min(query.page * PAGE_SIZE, total)

  return (
    <main className="bg-ivory pb-10">
      <CatalogHero />

      <div className="mx-auto mt-4 max-w-[1188px] px-4 sm:px-6">
        <nav aria-label="Kategori katalog" className="flex gap-2 overflow-x-auto pb-2">
          {CATALOG_CATEGORIES.map((category) => (
            <button
              key={category.key}
              type="button"
              onClick={() => setCategory(category.key)}
              aria-pressed={query.category === category.key}
              className={`min-h-8 shrink-0 rounded-full border px-3 text-[11px] font-medium transition sm:min-h-9 sm:px-4 sm:text-xs ${
                query.category === category.key
                  ? 'border-[#4b5232] bg-[#4b5232] text-white'
                  : 'border-[#ebe2d8] bg-white text-[#4b5232] hover:bg-[#f5f7ea]'
              }`}
            >
              {category.label}
            </button>
          ))}
        </nav>

        <div className="mt-3 grid gap-4 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-6">
            <div>
              <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
                aria-controls="catalog-filters"
                className="flex h-10 w-full items-center justify-between rounded-lg border border-[#ebe2d8] bg-white px-3 text-sm font-semibold text-[#4b5232] lg:hidden"
              >
                Filter Options
                <span aria-hidden="true">{filtersOpen ? '−' : '+'}</span>
              </button>
              <div
                id="catalog-filters"
                className={`${filtersOpen ? 'mt-3 block' : 'hidden'} rounded-xl border border-[#ebe2d8] bg-white p-4 lg:mt-0 lg:block`}
              >
                <FilterSidebar
                  query={query}
                  facets={result?.facets ?? {}}
                  onToggle={toggleFilter}
                  onCategory={setCategory}
                  onClear={clearAll}
                  hasActive={hasActive}
                />
              </div>
            </div>

            <section ref={resultsRef} aria-label="Produk katalog" className="scroll-mt-28">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="search"
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="Cari buket, bunga, atau warna..."
                    aria-label="Cari produk"
                    className="h-9 w-full rounded-lg border border-[#ebe2d8] bg-white px-3 text-xs outline-none transition focus:border-spring-green focus:ring-2 focus:ring-spring-green/30 sm:w-64"
                  />
                  <label className="flex items-center gap-2 text-xs text-[#6b7355]">
                    <span className="shrink-0">Urutkan:</span>
                    <select
                      value={query.sort}
                      onChange={(event) => setSort(event.target.value)}
                      className="h-9 w-full rounded-lg border border-[#ebe2d8] bg-white px-3 text-xs text-[#4b5232] outline-none focus:border-spring-green sm:w-auto"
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

              <p className="mt-3 text-[11px] text-[#6b7355]" aria-live="polite">
                {status === 'ready'
                  ? `Menampilkan ${from}–${to} dari ${total} produk`
                  : 'Memuat katalog...'}
              </p>

              <div className="mt-5">
                {status === 'loading' && <SkeletonGrid />}

                {status === 'error' && (
                  <div role="alert" className="rounded-xl border border-raspberry/30 bg-blush px-5 py-6 text-center">
                    <p className="text-sm font-semibold text-raspberry sm:text-base">
                      {errorMessage}
                    </p>
                    <button
                      type="button"
                      onClick={() => setReloadKey((key) => key + 1)}
                      className="mt-4 inline-flex h-10 items-center rounded-xl bg-brand-gradient px-6 text-sm font-bold text-white transition hover:brightness-95"
                    >
                      Coba lagi
                    </button>
                  </div>
                )}

                {status === 'ready' && result.items.length === 0 && (
                  <div className="rounded-xl bg-white/80 px-5 py-10 text-center">
                    <p className="text-base font-semibold text-brand-green">
                      Tidak ada bunga yang cocok dengan filter ini.
                    </p>
                    <button
                      type="button"
                      onClick={clearAll}
                      className="mt-4 text-sm font-bold text-raspberry underline-offset-4 hover:underline"
                    >
                      Hapus semua filter
                    </button>
                  </div>
                )}

                {status === 'ready' && result.items.length > 0 && (
                  <ul className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                    {result.items.map((product) => (
                      <li key={product.id}>
                        <CatalogProductCard product={product} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {status === 'ready' && (
                <Pagination page={query.page} totalPages={totalPages} onChange={goToPage} />
              )}
            </section>
          </div>
      </div>
    </main>
  )
}