import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from 'react'
import flowerBackdrop from '../../assets/admin/ae9c3.png'

/* ------------------------------------------------------------- daftar */

/** Kartu statistik berlatar bunga (Inventaris: Total Item / Stok Menipis / Stok Habis). */
export function StatCard({ label, value, note, tone = 'plain', valueClass = 'text-neutral-900' }) {
  const tones = { plain: 'bg-[#FFFDFB]', yellow: 'bg-[#FCEFD3]', pink: 'bg-[#FBE7EC]', green: 'bg-[#EEF1E3]', lilac: 'bg-[#ECE9F5]' }
  return (
    <article className={`relative isolate min-h-[130px] overflow-hidden rounded-3xl border border-[#F3E2E6] px-6 py-5 shadow-sm ${tones[tone]}`}>
      <img src={flowerBackdrop} alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25" />
      <p className="text-base text-neutral-700">{label}</p>
      <p className={`mt-1 font-display text-4xl font-bold ${valueClass}`}>{value}</p>
      <p className="mt-1 text-[15px] text-neutral-600">{note}</p>
    </article>
  )
}

/** Pil filter status: [{ value, label, count }] */
export function StatusPills({ options, value, onChange }) {
  return (
    <div role="tablist" aria-label="Filter status" className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-full px-5 py-2.5 text-[15px] font-semibold transition ${
            value === o.value ? 'bg-spring-green text-white' : 'bg-[#F4F1EC] text-neutral-800 hover:bg-sage'
          }`}
        >
          {o.label} {o.count ?? ''}
        </button>
      ))}
    </div>
  )
}

/** Kotak cari dengan jeda 350 ms. */
export function SearchPill({ value = '', onSearch, placeholder }) {
  const [text, setText] = useState(value)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return undefined
    }
    const timer = window.setTimeout(() => onSearch(text.trim()), 350)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  return (
    <input
      type="search"
      value={text}
      onChange={(event) => setText(event.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="h-14 w-full min-w-0 flex-1 rounded-full border border-[#F0D5DD] bg-white px-7 text-base text-neutral-900 outline-none placeholder:text-neutral-500 focus:border-spring-green"
    />
  )
}

/** Tombol − angka + untuk ubah stok cepat. */
export function Stepper({ value, onChange, disabled, tone = 'normal', label }) {
  const color = { normal: 'text-neutral-900', low: 'text-[#9A6412]', out: 'text-raspberry' }[tone]
  const btn =
    'flex h-8 w-8 items-center justify-center rounded-full border border-[#E7DCCB] text-lg font-bold text-spring-green transition hover:bg-sage disabled:cursor-not-allowed disabled:opacity-40'
  return (
    <div className="flex items-center gap-3">
      <button type="button" aria-label={`Kurangi stok ${label}`} disabled={disabled || value <= 0} onClick={() => onChange(-1)} className={btn}>
        –
      </button>
      <span className={`min-w-8 text-center text-xl font-bold ${color}`}>{value}</span>
      <button type="button" aria-label={`Tambah stok ${label}`} disabled={disabled} onClick={() => onChange(1)} className={btn}>
        +
      </button>
    </div>
  )
}

export function Toggle({ checked, onChange, label, disabled, showText }) {
  return (
    <span className="inline-flex items-center gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-9 w-16 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
          checked ? 'bg-spring-green' : 'bg-[#E6E1DB]'
        }`}
      >
        <span className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${checked ? 'left-8' : 'left-1'}`} />
      </button>
      {showText && <span className="text-[15px] text-neutral-700">{checked ? showText[0] : showText[1]}</span>}
    </span>
  )
}

function pageList(current, count) {
  if (count <= 6) return Array.from({ length: count }, (_, i) => i + 1)
  const pages = [...new Set([1, 2, 3, current - 1, current, current + 1, count])].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b)
  return pages.flatMap((p, i) => (i && p - pages[i - 1] > 1 ? ['…', p] : [p]))
}

export function Pager({ page, pageSize, total, onPage, noun = 'item' }) {
  const count = Math.max(1, Math.ceil(total / pageSize))
  const from = total ? (page - 1) * pageSize + 1 : 0
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-[15px] text-neutral-600" aria-live="polite">
        Menampilkan {from}–{Math.min(total, page * pageSize)} dari {total} {noun}
      </p>
      <nav aria-label="Halaman" className="flex items-center gap-2">
        {pageList(page, count).map((p, i) =>
          p === '…' ? (
            <span key={`gap-${i}`} className="px-2 text-neutral-600">…</span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === page ? 'page' : undefined}
              onClick={() => onPage(p)}
              className={`flex h-11 w-11 items-center justify-center rounded-full text-[17px] transition ${
                p === page ? 'bg-spring-green text-white' : 'text-neutral-800 hover:bg-sage'
              }`}
            >
              {p}
            </button>
          )
        )}
      </nav>
    </div>
  )
}

/* ------------------------------------------------------------- formulir */

/** Kotak isian dengan pesan error di sisi kanan kotak (gaya Figma). */
export function Field({ label, hint, error, children, className = '' }) {
  return (
    <div className={className}>
      {label && <p className="mb-2 text-base font-medium text-neutral-900">{label}</p>}
      <div className="relative">
        {/* saat error, teks contoh disembunyikan supaya tidak tertimpa pesan error */}
        {error
          ? Children.map(children, (child) => (isValidElement(child) && child.type === 'input' ? cloneElement(child, { placeholder: '' }) : child))
          : children}
        {error && (
          <span className="pointer-events-none absolute right-12 top-1/2 max-w-[55%] -translate-y-1/2 truncate text-right text-[15px] text-raspberry">
            {error}
          </span>
        )}
      </div>
      {hint && <p className="mt-2 text-sm text-neutral-500">{hint}</p>}
    </div>
  )
}

export const inputClass = (error) =>
  `h-14 w-full rounded-full border-2 bg-white px-6 text-base text-neutral-900 outline-none transition placeholder:text-neutral-400 ${
    error ? 'border-raspberry !pr-[48%] text-raspberry' : 'border-[#EEDFD8] focus:border-spring-green'
  }`

export const textareaClass =
  'min-h-36 w-full resize-y rounded-3xl border-2 border-[#EEDFD8] bg-white px-6 py-4 text-base text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-spring-green'

/** Pil merah di kanan atas: "4 isian belum benar. Perbaiki lalu simpan lagi." */
export function FormErrorPill({ count, message }) {
  if (!count && !message) return null
  return (
    <p role="alert" className="rounded-2xl border border-[#F3BFD0] bg-blush px-6 py-3 text-[15px] font-medium text-raspberry">
      {message ?? `${count} isian belum benar. Perbaiki lalu simpan lagi.`}
    </p>
  )
}

/** Area seret-lepas file. */
export function Dropzone({ accept, multiple, onFiles, title, note, error, children }) {
  const input = useRef(null)
  const [over, setOver] = useState(false)
  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          onFiles([...event.dataTransfer.files])
        }}
        className={`flex min-h-56 w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-8 text-center transition ${
          over ? 'border-raspberry bg-blush' : error ? 'border-raspberry bg-[#FDF3F6]' : 'border-[#EFA9C0] bg-[#FDF3F6] hover:bg-blush'
        }`}
      >
        {children}
        <span className="mt-1 text-lg text-raspberry">{title}</span>
        <span className="mt-2 text-[15px] text-neutral-600">{note}</span>
      </button>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(event) => {
          onFiles([...event.target.files])
          event.target.value = ''
        }}
      />
    </div>
  )
}

/** Baca angka dari input teks ("350.000" -> 350000). Kosong -> null, bukan angka -> NaN. */
export function parseNumber(text) {
  const raw = String(text ?? '').trim()
  if (!raw) return null
  const cleaned = raw.replace(/^rp\s*/i, '').replace(/[.\s]/g, '').replace(',', '.')
  return /^-?\d+(\.\d+)?$/.test(cleaned) ? Number(cleaned) : Number.NaN
}

export const formatThousands = (n) => (Number.isFinite(Number(n)) ? new Intl.NumberFormat('id-ID').format(Number(n)) : '')
