import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CatalogHero from '../components/catalog/CatalogHero'
import CatalogProductCard from '../components/catalog/CatalogProductCard'
import FilterSidebar from '../components/catalog/FilterSidebar'
import Pagination from '../components/catalog/Pagination'
import { CATALOG_CATEGORIES } from '../data/catalog'
import { EMPTY_QUERY, PAGE_SIZE, getProducts } from '../services/productService'

const FILTER_KEYS = ['flowerType', 'occasion', 'color', 'recipient', 'availability']

function SkeletonGrid() {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-[18px]" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="h-[212px] animate-pulse rounded-lg border border-[#F4CBD3] bg-white/70" />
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
      if (group === 'availability') {
        return {
          ...prev,
          availability: selected.includes(value) ? [] : [value],
          page: 1,
        }
      }
      return {
        ...prev,
        [group]: selected.includes(value)
          ? selected.filter((item) => item !== value)
          : [...selected, value],
        page: 1,
      }
    })
  }, [])

  const setCategory = (category) =>
    setQuery((prev) => ({
      ...prev,
      category,
      occasion: prev.occasion.filter((value) => value !== 'graduation'),
      page: 1,
    }))
  const setSort = (sort) => setQuery((prev) => ({ ...prev, sort, page: 1 }))
  const setPrice = (key, value) =>
    setQuery((prev) => ({ ...prev, [key]: value, page: 1 }))
  const toggleGraduation = () => {
    setQuery((prev) => ({
      ...prev,
      category: 'all',
      occasion: prev.occasion.includes('graduation')
        ? prev.occasion.filter((value) => value !== 'graduation')
        : [...prev.occasion, 'graduation'],
      page: 1,
    }))
  }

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
    Boolean(query.minPrice || query.maxPrice) ||
    FILTER_KEYS.some((key) => query[key].length > 0)

  const total = result?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const from = total === 0 ? 0 : (query.page - 1) * PAGE_SIZE + 1
  const to = Math.min(query.page * PAGE_SIZE, total)

  return (
    <main className="bg-ivory pb-0">
      <CatalogHero
        searchText={searchText}
        onSearchChange={setSearchText}
        sort={query.sort}
        onSortChange={setSort}
      />

      <div
        className="mx-auto mt-2 w-full max-w-[1188px] px-4 sm:px-6 md:px-[4.5vw] xl:px-0"
        style={{ width: 'calc(100% + (100vw - 100%))' }}
      >
        <nav aria-label="Kategori katalog" className="flex gap-2 overflow-x-auto">
          {CATALOG_CATEGORIES.map((category) => (
            <button
              key={category.key}
              type="button"
              onClick={() => setCategory(category.key)}
              aria-pressed={
                query.category === category.key &&
                !(category.key === 'all' && query.occasion.includes('graduation'))
              }
              className={`h-6 shrink-0 rounded-full border px-3 text-[10px] font-medium transition ${
                query.category === category.key &&
                !(category.key === 'all' && query.occasion.includes('graduation'))
                  ? 'border-[#4b5232] bg-[#4b5232] text-white'
                  : 'border-[#ebe2d8] bg-white text-[#4b5232] hover:bg-[#f5f7ea]'
              }`}
            >
              {category.label}
            </button>
          ))}
          <button
            type="button"
            onClick={toggleGraduation}
            aria-pressed={query.occasion.includes('graduation')}
            className={`h-6 shrink-0 rounded-full border px-3 text-[10px] font-medium transition ${
              query.occasion.includes('graduation')
                ? 'border-[#4b5232] bg-[#4b5232] text-white'
                : 'border-[#ebe2d8] bg-white text-[#4b5232] hover:bg-[#f5f7ea]'
            }`}
          >
            Buket Wisuda
          </button>
        </nav>

        <div className="mt-3 grid gap-3 md:grid-cols-[160px_minmax(0,1fr)] md:gap-[18px]">
            <div>
              <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
                aria-controls="catalog-filters"
                className="flex h-8 w-full items-center justify-between rounded-lg border border-[#ebe2d8] bg-white px-3 text-xs font-semibold text-[#4b5232] md:hidden"
              >
                Filter
                <span aria-hidden="true">{filtersOpen ? '−' : '+'}</span>
              </button>
              <div
                id="catalog-filters"
                className={`${filtersOpen ? 'mt-3 block' : 'hidden'} rounded-xl border border-[#ebe2d8] bg-white p-3 md:mt-0 md:block`}
              >
                <FilterSidebar
                  query={query}
                  facets={result?.facets ?? {}}
                  onToggle={toggleFilter}
                  onCategory={setCategory}
                  onPriceChange={setPrice}
                  onClear={clearAll}
                  hasActive={hasActive}
                />
              </div>
            </div>

            <section ref={resultsRef} aria-label="Produk katalog" className="scroll-mt-28">
              <p className="sr-only" aria-live="polite">
                {status === 'ready'
                  ? `Menampilkan ${from}–${to} dari ${total} produk`
                  : 'Memuat katalog...'}
              </p>

              <div className="mt-0">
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
                  <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-[18px]">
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