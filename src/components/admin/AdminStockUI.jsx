import { useEffect, useState } from 'react'
import { STOCK_STATUS } from '../../services/adminCatalogService'

// Komponen bersama untuk halaman Produk dan Inventaris admin.

export function StockStats({ stats, labelTotal = 'Total' }) {
  const cards = [
    { key: 'total', label: labelTotal, tone: 'text-neutral-900' },
    { key: 'available', label: 'Tersedia', tone: 'text-brand-green' },
    { key: 'low', label: 'Stok Menipis', tone: 'text-raspberry' },
    { key: 'out', label: 'Stok Habis', tone: 'text-raspberry' },
  ]
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.key} className="rounded-2xl border border-moss bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-neutral-600">{c.label}</p>
          <p className={`mt-1 text-2xl font-bold ${c.tone}`}>{stats?.[c.key] ?? '–'}</p>
        </div>
      ))}
    </div>
  )
}

export function StockStatusTabs({ value, onChange, withHidden = false }) {
  const tabs = [
    ['', 'Semua'],
    ['available', 'Tersedia'],
    ['low', 'Menipis'],
    ['out', 'Habis'],
    ...(withHidden ? [['hidden', 'Disembunyikan']] : []),
  ]
  return (
    <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter status stok">
      {tabs.map(([key, label]) => (
        <button
          key={key || 'all'}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold transition ${
            value === key ? 'bg-spring-green text-white' : 'bg-ivory text-neutral-700 hover:bg-sage'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

// Kotak pencarian dengan jeda 350 ms supaya tidak memanggil API di setiap ketikan.
export function StockSearch({ onSearch, placeholder }) {
  const [text, setText] = useState('')
  useEffect(() => {
    const t = setTimeout(() => onSearch(text.trim()), 350)
    return () => clearTimeout(t)
  }, [text, onSearch])
  return (
    <input
      type="search"
      value={text}
      onChange={(e) => setText(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="h-11 w-full max-w-md rounded-xl border border-neutral-300 bg-white px-4 text-sm outline-none transition placeholder:text-neutral-400 focus:border-spring-green focus:ring-2 focus:ring-spring-green/30"
    />
  )
}

export function StockBadge({ status }) {
  const s = STOCK_STATUS[status] ?? { label: status ?? '-', className: 'bg-ivory text-neutral-700' }
  return (
    <span className={`inline-flex w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${s.className}`}>
      {s.label}
    </span>
  )
}

export function NumberCell({ value, onChange, disabled, label, min = 0, width = 'w-24' }) {
  return (
    <input
      type="number"
      inputMode="numeric"
      min={min}
      value={value}
      disabled={disabled}
      aria-label={label}
      onChange={(e) => onChange(e.target.value)}
      className={`${width} rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-spring-green focus:ring-2 focus:ring-spring-green/30 disabled:bg-neutral-100 disabled:text-neutral-500`}
    />
  )
}

export function Toggle({ checked, onChange, label, disabled }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-spring-green"
      />
      {label}
    </label>
  )
}

export function Pager({ page, pageSize, total, onPage }) {
  const pages = Math.max(1, Math.ceil(total / (pageSize || 1)))
  if (pages <= 1) return null
  return (
    <div className="mt-4 flex items-center justify-center gap-2 text-sm">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className="rounded-full border border-moss px-3 py-1.5 font-semibold disabled:opacity-40"
      >
        Sebelumnya
      </button>
      <span className="px-2 text-neutral-600">
        Halaman {page} dari {pages}
      </span>
      <button
        type="button"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
        className="rounded-full border border-moss px-3 py-1.5 font-semibold disabled:opacity-40"
      >
        Berikutnya
      </button>
    </div>
  )
}

export const inputClass =
  'h-10 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-spring-green focus:ring-2 focus:ring-spring-green/30'

export const primaryBtn =
  'rounded-full bg-spring-green px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-40'

export const ghostBtn =
  'rounded-full border border-moss px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:bg-sage disabled:opacity-40'
