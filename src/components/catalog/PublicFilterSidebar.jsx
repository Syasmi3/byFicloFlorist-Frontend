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

export default function PublicFilterSidebar({ query, facets, onToggle, onCategory, onClear, hasActive }) {
  const categories = CATALOG_CATEGORIES.filter((item) => item.key !== 'all')

  return (
    <aside aria-label="Filter options">
      <div className="flex items-end justify-between border-b border-neutral-300 pb-2">
        <h2 className="font-display text-base font-bold text-spring-green">Filter Options</h2>
        {hasActive && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-bold text-raspberry underline-offset-4 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <fieldset className="mt-4">
        <legend className="text-xs font-bold text-raspberry">By Category</legend>
        <ul className="mt-2">
          <OptionRow
            type="radio"
            name="category"
            label="All"
            count={Object.values(facets.category ?? {}).reduce((a, b) => a + b, 0)}
            checked={query.category === 'all'}
            onChange={() => onCategory('all')}
          />
          {categories.map((item) => (
            <OptionRow
              key={item.key}
              type="radio"
              name="category"
              label={item.label}
              count={facets.category?.[item.key]}
              checked={query.category === item.key}
              onChange={() => onCategory(item.key)}
            />
          ))}
        </ul>
      </fieldset>

      {FILTER_GROUPS.map((group) => (
        <fieldset key={group.key} className="mt-5">
          <legend className="text-xs font-bold text-raspberry">{group.title}</legend>
          <ul className="mt-2">
            {group.options.map((option) => (
              <OptionRow
                key={option.value}
                type="checkbox"
                name={`${group.key}-${option.value}`}
                label={option.label}
                count={facets[group.key]?.[option.value]}
                checked={(query[group.key] ?? []).includes(option.value)}
                onChange={() => onToggle(group.key, option.value)}
              />
            ))}
          </ul>
        </fieldset>
      ))}
    </aside>
  )
}
