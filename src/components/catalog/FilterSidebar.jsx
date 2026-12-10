import { FILTER_GROUPS } from '../../data/allProducts'
import { CATALOG_CATEGORIES } from '../../data/catalog'

const COLOR_SWATCHES = {
  pink: '#e8a5af',
  red: '#c73a63',
  white: '#fffdf7',
  purple: '#9e82b6',
  blue: '#7aa5bb',
  green: '#8a9a52',
  yellow: '#efc867',
  black: '#2b3020',
  mixed: 'linear-gradient(135deg, #c73a63 0 25%, #efc867 25% 50%, #8a9a52 50% 75%, #9e82b6 75%)',
}

const OPTION_LABELS = {
  red: 'Merah',
  pink: 'Merah muda',
  white: 'Putih',
  purple: 'Ungu',
  blue: 'Biru',
  green: 'Hijau',
  yellow: 'Kuning',
  black: 'Hitam',
  mixed: 'Campuran',
  roses: 'Mawar',
  tulips: 'Tulip',
  lilies: 'Lili',
  orchids: 'Anggrek',
  daisies: 'Aster',
  sunflowers: 'Matahari',
  graduation: 'Wisuda',
  birthday: 'Ulang Tahun',
  anniversary: 'Hari Jadi',
  congratulations: 'Selamat',
  'just-because': 'Hadiah',
  'for-her': 'Untuk Wanita',
  'for-him': 'Untuk Pria',
  'for-kids': 'Untuk Anak',
  'corporate-gifts': 'Hadiah Kantor',
  'in-stock': 'Tersedia',
  'out-of-stock': 'Habis',
}

function OptionRow({ type, name, label, count, checked, onChange }) {
  const disabled = count === 0 && !checked
  return (
    <li>
      <label
        className={`flex items-center gap-2 py-1 text-[10px] font-medium ${
          disabled ? 'cursor-not-allowed text-neutral-400' : 'cursor-pointer text-neutral-800'
        }`}
      >
        <input
          type={type}
          name={name}
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          className="peer sr-only"
        />
        <span className="flex flex-1 items-center gap-2 peer-focus-visible:rounded peer-focus-visible:outline-2 peer-focus-visible:outline-spring-green">
          <span
            aria-hidden="true"
            className={`flex h-3 w-3 shrink-0 items-center justify-center rounded-[3px] border ${
              checked
                ? 'border-[#4b5232] bg-[#4b5232] text-white'
                : 'border-[#c9c4b8] bg-white'
            }`}
          >
            {checked && (
              <svg viewBox="0 0 12 12" className="h-2 w-2" fill="none">
                <path d="m2 6 2.5 2.5L10 3" stroke="currentColor" strokeWidth="2" />
              </svg>
            )}
          </span>
          <span className="flex-1">{label}</span>
          {count !== undefined && <span className="text-[9px] text-neutral-500">{count}</span>}
        </span>
      </label>
    </li>
  )
}

export default function FilterSidebar({
  query,
  facets,
  onToggle,
  onCategory,
  onPriceChange,
  onClear,
  hasActive,
}) {
  const categories = CATALOG_CATEGORIES.filter((item) => item.key !== 'all')
  const colorGroup = FILTER_GROUPS.find((group) => group.key === 'color')
  const visibleColors = colorGroup.options.filter(({ value }) =>
    ['pink', 'red', 'white', 'purple', 'blue', 'green'].includes(value)
  )
  const additionalColors = colorGroup.options.filter(
    ({ value }) => !visibleColors.some((color) => color.value === value)
  )
  const additionalGroups = FILTER_GROUPS.filter(
    (group) => !['color', 'availability'].includes(group.key)
  )
  const colorName = (value) => OPTION_LABELS[value] ?? value
  const isAvailableOnly = query.availability.includes('in-stock')

  return (
    <aside aria-label="Filter produk">
      <div className="flex items-end justify-between border-b border-[#ebe2d8] pb-2">
        <h2 className="font-display text-xs font-bold italic text-[#4b5232]">Filter</h2>
        {hasActive && (
          <button
            type="button"
            onClick={onClear}
            className="text-[9px] font-medium text-raspberry underline-offset-4 hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      <fieldset className="mt-3">
        <legend className="font-display text-[11px] font-bold italic text-[#4b5232]">
          Kategori
        </legend>
        <ul className="mt-1">
          {categories.map((item) => (
            <OptionRow
              key={item.key}
              type="radio"
              name="category"
              label={item.label === 'Vase Arrangement' ? 'Vase Arrangement' : item.label}
              count={facets.category?.[item.key] ?? 0}
              checked={query.category === item.key}
              onChange={() => onCategory(item.key)}
            />
          ))}
        </ul>
      </fieldset>

      <fieldset className="mt-3 border-t border-[#ebe2d8] pt-3">
        <legend className="font-display text-[11px] font-bold italic text-[#4b5232]">
          Rentang Harga
        </legend>
        <div className="mt-1 grid grid-cols-2 gap-2">
          <label className="min-w-0 rounded border border-[#ebe2d8] px-2 py-1">
            <span className="block text-[8px] text-neutral-500">Min</span>
            <input
              type="number"
              min="0"
              step="1000"
              value={query.minPrice}
              onChange={(event) => onPriceChange('minPrice', event.target.value)}
              aria-label="Harga minimum"
              className="w-full bg-transparent text-[9px] text-[#2e3222] outline-none"
            />
          </label>
          <label className="min-w-0 rounded border border-[#ebe2d8] px-2 py-1">
            <span className="block text-[8px] text-neutral-500">Maks</span>
            <input
              type="number"
              min="0"
              step="1000"
              value={query.maxPrice}
              onChange={(event) => onPriceChange('maxPrice', event.target.value)}
              aria-label="Harga maksimum"
              className="w-full bg-transparent text-[9px] text-[#2e3222] outline-none"
            />
          </label>
        </div>
      </fieldset>

      <fieldset className="mt-3 border-t border-[#ebe2d8] pt-3">
        <legend className="font-display text-[11px] font-bold italic text-[#4b5232]">
          Warna
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {visibleColors.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-label={colorName(option.value)}
              aria-pressed={query.color.includes(option.value)}
              onClick={() => onToggle('color', option.value)}
              className={`h-4 w-4 rounded-full border border-[#e4d8d1] transition ${
                query.color.includes(option.value)
                  ? 'ring-2 ring-raspberry ring-offset-1'
                  : 'hover:ring-1 hover:ring-spring-green'
              }`}
              style={{ background: COLOR_SWATCHES[option.value] }}
              title={colorName(option.value)}
            />
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-3 border-t border-[#ebe2d8] pt-3">
        <legend className="sr-only">Ketersediaan</legend>
        <label className="flex cursor-pointer items-center justify-between gap-2 text-[10px] font-medium text-[#2e3222]">
          <input
            type="checkbox"
            checked={isAvailableOnly}
            onChange={() => onToggle('availability', 'in-stock')}
            className="peer sr-only"
          />
          <span className="peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-spring-green">
            Hanya yang tersedia
          </span>
          <span
            aria-hidden="true"
            className={`relative h-4 w-7 rounded-full transition ${
              isAvailableOnly ? 'bg-[#8a9a52]' : 'bg-[#d6d3c8]'
            }`}
          >
            <span
              className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition ${
                isAvailableOnly ? 'left-3.5' : 'left-0.5'
              }`}
            />
          </span>
        </label>
      </fieldset>

      <details className="mt-3 border-t border-[#ebe2d8] pt-2">
        <summary className="cursor-pointer font-display text-[10px] font-bold italic text-[#4b5232]">
          Filter lainnya
        </summary>
        <div className="mt-2 space-y-3">
          {additionalGroups.map((group) => (
            <fieldset key={group.key}>
              <legend className="text-[10px] font-semibold text-[#4b5232]">
                {{
                  flowerType: 'Jenis Bunga',
                  occasion: 'Acara',
                  recipient: 'Penerima',
                }[group.key] ?? group.title}
              </legend>
              <ul className="mt-1">
                {group.options.map((option) => (
                  <OptionRow
                    key={option.value}
                    type="checkbox"
                    name={`${group.key}-${option.value}`}
                    label={OPTION_LABELS[option.value] ?? option.label}
                    count={facets[group.key]?.[option.value] ?? 0}
                    checked={query[group.key].includes(option.value)}
                    onChange={() => onToggle(group.key, option.value)}
                  />
                ))}
              </ul>
            </fieldset>
          ))}
          {additionalColors.length > 0 && (
            <fieldset>
              <legend className="text-[10px] font-semibold text-[#4b5232]">Warna lainnya</legend>
              <ul className="mt-1">
                {additionalColors.map((option) => (
                  <OptionRow
                    key={option.value}
                    type="checkbox"
                    name={`color-${option.value}`}
                    label={colorName(option.value)}
                    count={facets.color?.[option.value] ?? 0}
                    checked={query.color.includes(option.value)}
                    onChange={() => onToggle('color', option.value)}
                  />
                ))}
              </ul>
            </fieldset>
          )}
        </div>
      </details>
    </aside>
  )
}
