import { FILTER_GROUPS } from '../../data/allProducts'
import { CATALOG_CATEGORIES } from '../../data/catalog'

function Radio({ checked }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
        checked ? 'border-raspberry' : 'border-neutral-400'
      }`}
    >
      {checked && <span className="h-2 w-2 rounded-full bg-raspberry" />}
    </span>
  )
}

function OptionRow({ type, name, label, count, checked, onChange }) {
  const disabled = count === 0 && !checked
  return (
    <li>
      <label
        className={`flex items-center gap-2 py-1 text-xs font-medium ${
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
          <Radio checked={checked} />
          <span className="flex-1">{label}</span>
          <span className="text-neutral-500">({count ?? 0})</span>
        </span>
      </label>
    </li>
  )
}

export default function FilterSidebar({ query, facets, onToggle, onCategory, onClear, hasActive }) {
  const categories = CATALOG_CATEGORIES.filter((item) => item.key !== 'all')
  const groupTitle = {
    flowerType: 'Jenis Bunga',
    occasion: 'Acara',
    color: 'Warna',
    recipient: 'Penerima',
    availability: 'Ketersediaan',
  }

  return (
    <aside aria-label="Filter produk">
      <div className="flex items-end justify-between border-b border-[#ebe2d8] pb-2">
        <h2 className="font-display text-sm font-bold italic text-[#4b5232]">Filter</h2>
        {hasActive && (
          <button
            type="button"
            onClick={onClear}
            className="text-[10px] font-medium text-raspberry underline-offset-4 hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      <fieldset className="mt-3">
        <legend className="font-display text-xs font-bold italic text-[#4b5232]">Kategori</legend>
        <ul className="mt-2">
          <OptionRow
            type="radio"
            name="category"
            label="Semua"
            count={Object.values(facets.category ?? {}).reduce((a, b) => a + b, 0)}
            checked={query.category === 'all'}
            onChange={() => onCategory('all')}
          />
          {categories.map((item) => (
            <OptionRow
              key={item.key}
              type="radio"
              name="category"
              label={item.label === 'Vase Arrangement' ? 'Rangkaian Vas' : item.label}
              count={facets.category?.[item.key]}
              checked={query.category === item.key}
              onChange={() => onCategory(item.key)}
            />
          ))}
        </ul>
      </fieldset>

      {FILTER_GROUPS.map((group) => (
        <fieldset key={group.key} className="mt-3 border-t border-[#ebe2d8] pt-3">
          <legend className="font-display text-xs font-bold italic text-[#4b5232]">
            {groupTitle[group.key] ?? group.title}
          </legend>
          <ul className="mt-2">
            {group.options.map((option) => (
              <OptionRow
                key={option.value}
                type="checkbox"
                name={`${group.key}-${option.value}`}
                label={option.label
                  .replace('Roses', 'Mawar')
                  .replace('Tulips', 'Tulip')
                  .replace('Lilies', 'Lili')
                  .replace('Orchids', 'Anggrek')
                  .replace('Daisies', 'Aster')
                  .replace('Sunflowers', 'Matahari')
                  .replace('Graduation', 'Wisuda')
                  .replace('Birthday', 'Ulang Tahun')
                  .replace('Anniversary', 'Hari Jadi')
                  .replace('Congratulations', 'Selamat')
                  .replace('Just Because', 'Hadiah')
                  .replace('For Her', 'Untuk Wanita')
                  .replace('For Him', 'Untuk Pria')
                  .replace('For Kids', 'Untuk Anak')
                  .replace('Corporate Gifts', 'Hadiah Kantor')
                  .replace('In Stock', 'Tersedia')
                  .replace('Out of Stocks', 'Habis')}
                count={facets[group.key]?.[option.value]}
                checked={query[group.key].includes(option.value)}
                onChange={() => onToggle(group.key, option.value)}
              />
            ))}
          </ul>
        </fieldset>
      ))}
    </aside>
  )
}