import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import CatalogHero from '../components/catalog/CatalogHero'
import CatalogProductCard from '../components/catalog/CatalogProductCard'
import PublicFilterSidebar from '../components/catalog/PublicFilterSidebar'
import PublicPagination from '../components/catalog/PublicPagination'
import FlowerDecor from '../components/ui/FlowerDecor'
import pattern2 from '../assets/pattern2.png'
import pattern3 from '../assets/pattern3.png'
import { CATALOG_CATEGORIES } from '../data/catalog'
import { SORT_OPTIONS } from '../data/allProducts'
import { EMPTY_QUERY, PAGE_SIZE, getProducts } from '../services/productService'

const DECOR = [
  { src: pattern2, top: '24%', left: '-4%', width: 320, rotate: -8, opacity: 0.25 },
  { src: pattern3, top: '52%', right: '-4%', width: 320, rotate: 10, opacity: 0.25 },
  { src: pattern2, top: '80%', left: '-3%', width: 300, rotate: 12, opacity: 0.25 },
]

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

export default function PublicCatalogPage() {
  const [searchParams] = useSearchParams()
  const rawCategory = searchParams.get('category')
  const urlCategory = CATALOG_CATEGORIES.some((c) => c.key === rawCategory)
    ? rawCategory
    : 'all'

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
    FILTER_KEYS.some((key) => (query[key] ?? []).length > 0)

  const total = result?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const from = total === 0 ? 0 : (query.page - 1) * PAGE_SIZE + 1
  const to = Math.min(query.page * PAGE_SIZE, total)

  return (
    <main className="relative overflow-hidden bg-ivory pb-12">
      <FlowerDecor items={DECOR} />
      <div className="relative z-10">
        <CatalogHero />

        <div className="mx-auto mt-8 max-w-[1440px] px-4 sm:px-6 lg:mt-10 lg:px-12">
          <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
            <div>
              <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
                aria-controls="catalog-filters"
                className="flex h-11 w-full items-center justify-between rounded-xl border border-spring-green/40 bg-white px-4 text-sm font-bold text-spring-green lg:hidden"
              >
                Filter Options
                <span aria-hidden="true">{filtersOpen ? '−' : '+'}</span>
              </button>
              <div
                id="catalog-filters"
                className={`${filtersOpen ? 'mt-4 block' : 'hidden'} rounded-xl bg-white/70 p-4 lg:mt-0 lg:block lg:bg-transparent lg:p-0`}
              >
                <PublicFilterSidebar
                  query={query}
                  facets={result?.facets ?? {}}
                  onToggle={toggleFilter}
                  onCategory={setCategory}
                  onClear={clearAll}
                  hasActive={hasActive}
                />
              </div>
            </div>

            <section ref={resultsRef} aria-label="Products" className="scroll-mt-28">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-display text-base font-bold text-spring-green sm:text-lg" aria-live="polite">
                  {status === 'ready'
                    ? `Showing ${from}-${to} of ${total} results`
                    : 'Loading products...'}
                </p>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    type="search"
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                    placeholder="Search bouquets..."
                    aria-label="Search products"
                    className="h-10 w-full rounded-full border border-neutral-300 bg-white px-4 text-sm font-medium outline-none transition focus:border-spring-green focus:ring-2 focus:ring-spring-green/30 sm:w-56"
                  />
                  <label className="flex items-center gap-2 text-sm font-bold text-neutral-800">
                    <span className="shrink-0">Sort by :</span>
                    <select
                      value={query.sort}
                      onChange={(event) => setSort(event.target.value)}
                      className="h-10 w-full rounded-full border border-neutral-300 bg-white px-3 text-sm font-semibold text-neutral-800 outline-none focus:border-spring-green sm:w-auto"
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
                      Try again
                    </button>
                  </div>
                )}

                {status === 'ready' && result.items.length === 0 && (
                  <div className="rounded-xl bg-white/80 px-5 py-10 text-center">
                    <p className="text-base font-semibold text-brand-green">
                      No bouquets match your filters.
                    </p>
                    <button
                      type="button"
                      onClick={clearAll}
                      className="mt-4 text-sm font-bold text-raspberry underline-offset-4 hover:underline"
                    >
                      Clear all filters
                    </button>
                  </div>
                )}

                {status === 'ready' && result.items.length > 0 && (
                  <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5">
                    {result.items.map((product) => (
                      <li key={product.id}>
                        <Link
                          to={`/catalog/${product.id}`}
                          aria-label={`Lihat detail ${product.name}`}
                          className="block h-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spring-green"
                        >
                          <CatalogProductCard product={product} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {status === 'ready' && (
                <PublicPagination page={query.page} totalPages={totalPages} onChange={goToPage} />
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
