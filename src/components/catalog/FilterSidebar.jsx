import { useEffect, useState } from 'react'
import { CATALOG_CATEGORIES } from '../../data/catalog'

const SIDEBAR_CATEGORIES = [
  ...CATALOG_CATEGORIES.filter((item) => item.key !== 'all'),
  { key: 'graduation-bouquet', label: 'Buket Wisuda' },
]

const COLOR_SWATCHES = [
  { value: 'pink', label: 'Pink', hex: '#E78EA9' },
  { value: 'red', label: 'Merah', hex: '#C73A63' },
  { value: 'white', label: 'Putih / Ivory', hex: '#FFFDF7' },
  { value: 'purple', label: 'Lavender', hex: '#A18ABC' },
  { value: 'yellow', label: 'Kuning / Oranye', hex: '#F2B949' },
  { value: 'green', label: 'Hijau', hex: '#8FA55E' },
  { value: 'blue', label: 'Biru', hex: '#7FA7D8' },
  { value: 'black', label: 'Hitam', hex: '#37352F' },
]

const SIZE_OPTIONS = [
  { value: 'small', short: 'S', label: 'Small' },
  { value: 'medium', short: 'M', label: 'Medium' },
  { value: 'large', short: 'L', label: 'Large' },
]

const MAX_SLIDER_PRICE = 1000000

const parseDigits = (value) => value.replace(/[^\d]/g, '')
const formatThousands = (digits) =>
  digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : ''

export default function FilterSidebar({
  query,
  facets,
  onToggle,
  onCategory,
  onPriceChange,
  onClear,
  hasActive,
}) {
  const [minText, setMinText] = useState(query.minPrice)
  const [maxText, setMaxText] = useState(query.maxPrice)
  const [prevQueryPrices, setPrevQueryPrices] = useState({
    min: query.minPrice,
    max: query.maxPrice,
  })

  if (
    query.minPrice !== prevQueryPrices.min ||
    query.maxPrice !== prevQueryPrices.max
  ) {
    setPrevQueryPrices({ min: query.minPrice, max: query.maxPrice })
    setMinText(query.minPrice)
    setMaxText(query.maxPrice)
  }

  useEffect(() => {
    const cleanMin = parseDigits(minText)
    const cleanMax = parseDigits(maxText)
    if (cleanMin === query.minPrice && cleanMax === query.maxPrice) return undefined
    const timer = window.setTimeout(() => {
      onPriceChange({ minPrice: cleanMin, maxPrice: cleanMax })
    }, 350)
    return () => window.clearTimeout(timer)
  }, [maxText, minText, onPriceChange, query.maxPrice, query.minPrice])

  const inStockOnly = query.availability.includes('in-stock')
  const sliderMax = Number(parseDigits(maxText)) || MAX_SLIDER_PRICE
  const sliderPercent = Math.min(100, Math.max(0, (sliderMax / MAX_SLIDER_PRICE) * 100))

  return (
    <aside
      aria-label="Filter katalog"
      className="rounded-2xl border border-[#EDE6D6] bg-white p-4 shadow-xs sm:p-5"
    >
      <div className="flex items-center justify-between border-b border-[#f1ece4] pb-3">
        <h2 className="font-display text-base font-bold italic text-[#4A5034]">Filter</h2>
        <button
          type="button"
          onClick={onClear}
          disabled={!hasActive}
          className="text-xs font-semibold text-[#B3405B] transition hover:underline disabled:cursor-default disabled:opacity-40 disabled:no-underline"
        >
          Reset
        </button>
      </div>

      {/* Kategori (single selection) */}
      <fieldset className="mt-4 border-b border-[#f1ece4] pb-4">
        <legend className="font-display text-xs font-bold italic text-[#4A5034]">
          Kategori
        </legend>
        <ul className="mt-2.5 space-y-2">
          {SIDEBAR_CATEGORIES.map((item) => {
            const checked = query.category === item.key
            const count = facets.category?.[item.key]
            return (
              <li key={item.key}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => onCategory(checked ? 'all' : item.key)}
                  className="flex w-full items-center justify-between gap-2 py-0.5 text-left text-xs transition hover:text-[#2e3222]"
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition ${
                        checked
                          ? 'border-[#4A5034] bg-[#4A5034] text-white'
                          : 'border-[#d5d0c7] bg-white'
                      }`}
                    >
                      {checked && (
                        <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.4">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                        </svg>
                      )}
                    </span>
                    <span className={checked ? 'font-semibold text-[#2e3222]' : 'text-[#4b5232]'}>
                      {item.label}
                    </span>
                  </span>
                  <span className="text-[11px] text-[#8a8580]">{count ?? 0}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </fieldset>

      {/* Rentang Harga */}
      <fieldset className="mt-4 border-b border-[#f1ece4] pb-4">
        <legend className="font-display text-xs font-bold italic text-[#4A5034]">
          Rentang Harga
        </legend>
        <div className="mt-3">
          <input
            type="range"
            min="0"
            max={MAX_SLIDER_PRICE}
            step="10000"
            value={Math.min(sliderMax, MAX_SLIDER_PRICE)}
            aria-label="Batas harga maksimal"
            onChange={(event) => {
              const val = event.target.value
              setMaxText(Number(val) >= MAX_SLIDER_PRICE ? '' : val)
            }}
            style={{
              background: `linear-gradient(to right, #B3405B 0%, #B3405B ${sliderPercent}%, #f4cbd5 ${sliderPercent}%, #f4cbd5 100%)`,
            }}
            className="h-1 w-full cursor-pointer appearance-none rounded-full accent-[#B3405B]"
          />
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="rounded-xl border border-[#EBE2D8] bg-white px-2 py-1.5 focus-within:border-spring-green">
              <span className="block text-[10px] text-[#8a8580]">Min</span>
              <span className="mt-0.5 flex items-center gap-0.5 text-[11px] font-bold text-[#2e3222]">
                <span className="shrink-0">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatThousands(minText)}
                  placeholder="0"
                  aria-label="Harga minimum"
                  onChange={(event) => setMinText(parseDigits(event.target.value))}
                  className="w-full min-w-0 bg-transparent text-[11px] font-bold text-[#2e3222] outline-none placeholder:font-medium placeholder:text-[#bbb5aa]"
                />
              </span>
            </label>
            <label className="rounded-xl border border-[#EBE2D8] bg-white px-2 py-1.5 focus-within:border-spring-green">
              <span className="block text-[10px] text-[#8a8580]">Maks</span>
              <span className="mt-0.5 flex items-center gap-0.5 text-[11px] font-bold text-[#2e3222]">
                <span className="shrink-0">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={formatThousands(maxText)}
                  placeholder="1.000.000"
                  aria-label="Harga maksimum"
                  onChange={(event) => setMaxText(parseDigits(event.target.value))}
                  className="w-full min-w-0 bg-transparent text-[11px] font-bold text-[#2e3222] outline-none placeholder:font-medium placeholder:text-[#bbb5aa]"
                />
              </span>
            </label>
          </div>
        </div>
      </fieldset>

      {/* Warna */}
      <fieldset className="mt-4 border-b border-[#f1ece4] pb-4">
        <legend className="font-display text-xs font-bold italic text-[#4A5034]">
          Warna
        </legend>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {COLOR_SWATCHES.map((swatch) => {
            const active = query.color.includes(swatch.value)
            return (
              <button
                key={swatch.value}
                type="button"
                aria-label={swatch.label}
                title={swatch.label}
                aria-pressed={active}
                onClick={() => onToggle('color', swatch.value)}
                className={`flex h-5 w-5 items-center justify-center rounded-full border transition ${
                  active
                    ? 'border-[#4A5034] ring-2 ring-[#4A5034] ring-offset-1'
                    : 'border-[#dfd6cc] hover:scale-105'
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            )
          })}
        </div>
      </fieldset>

      {/* Ukuran */}
      <fieldset className="mt-4 border-b border-[#f1ece4] pb-4">
        <legend className="font-display text-xs font-bold italic text-[#4A5034]">
          Ukuran
        </legend>
        <div className="mt-2.5 flex gap-2">
          {SIZE_OPTIONS.map((size) => {
            const active = (query.size ?? []).includes(size.value)
            return (
              <button
                key={size.value}
                type="button"
                aria-label={`Ukuran ${size.label}`}
                aria-pressed={active}
                onClick={() => onToggle('size', size.value)}
                className={`flex h-8 w-10 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                  active
                    ? 'border-[#D7788F] bg-[#FFF7F8] text-[#B3405B]'
                    : 'border-[#EBE2D8] bg-white text-[#4b5232] hover:border-[#D7A1AD]'
                }`}
              >
                {size.short}
              </button>
            )
          })}
        </div>
      </fieldset>

      {/* Hanya yang tersedia */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-[#4b5232]">Hanya yang tersedia</span>
        <button
          type="button"
          role="switch"
          aria-checked={inStockOnly}
          aria-label="Hanya yang tersedia"
          onClick={() => onToggle('availability', 'in-stock')}
          className={`relative h-5 w-10 shrink-0 rounded-full transition ${
            inStockOnly ? 'bg-[#7C884C]' : 'bg-[#d8d3c8]'
          }`}
        >
          <span
            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
              inStockOnly ? 'left-5.5' : 'left-0.5'
            }`}
          />
        </button>
      </div>
    </aside>
  )
}
