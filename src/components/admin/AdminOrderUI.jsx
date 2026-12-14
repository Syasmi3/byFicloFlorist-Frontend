import { useEffect } from 'react'

/* Warna badge mengikuti frame Figma admin. */
const statusStyles = {
  'Menunggu Pembayaran': 'bg-[#FCEFD3] text-[#9A6412]',
  'Menunggu Verifikasi': 'bg-[#FCEFD3] text-[#9A6412]',
  Diproses: 'bg-blush text-raspberry',
  Dikirim: 'bg-[#E8EDDA] text-[#5E6B33]',
  Selesai: 'bg-[#E8EDDA] text-[#5E6B33]',
  Terbit: 'bg-blush text-raspberry',
  LUNAS: 'bg-[#E8EDDA] text-[#5E6B33]',
  Tersedia: 'bg-[#E8EDDA] text-[#5E6B33]',
  Menipis: 'bg-[#FCEFD3] text-[#9A6412]',
  Habis: 'bg-blush text-raspberry',
  Ditolak: 'bg-[#F9DCDA] text-[#B5352F]',
  Kedaluwarsa: 'bg-[#F9DCDA] text-[#B5352F]',
  Dibatalkan: 'bg-[#F9DCDA] text-[#B5352F]',
}

export function AdminStatusBadge({ status, size = 'md', className = '' }) {
  const sizing = size === 'sm' ? 'px-3 py-1 text-xs' : 'px-4 py-1.5 text-sm'
  return (
    <span
      className={`inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full font-medium ${sizing} ${
        statusStyles[status] ?? 'bg-ivory text-neutral-700'
      } ${className}`}
    >
      {status}
    </span>
  )
}

/** Judul halaman: huruf miring raspberry seperti di Figma. */
export function AdminPageTitle({ children, className = '' }) {
  return (
    <h1 className={`font-display text-4xl italic leading-tight text-raspberry sm:text-5xl ${className}`}>
      {children}
    </h1>
  )
}

export function AdminSectionTitle({ children, className = '' }) {
  return <h2 className={`font-display text-xl font-bold text-raspberry ${className}`}>{children}</h2>
}

export function AdminCard({ title, description, children, className = '' }) {
  return (
    <section className={`min-w-0 rounded-3xl border border-[#F3E2E6] bg-[#FFFDFB] p-5 shadow-sm sm:p-7 ${className}`}>
      {title && (
        <div className="mb-4">
          <AdminSectionTitle>{title}</AdminSectionTitle>
          {description && <p className="mt-1 text-sm leading-6 text-neutral-600">{description}</p>}
        </div>
      )}
      {children}
    </section>
  )
}

export function AdminInfoRow({ label, value, strong = false }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-[15px]">
      <dt className="min-w-0 text-neutral-500">{label}</dt>
      <dd className={`max-w-[65%] break-words text-right ${strong ? 'font-bold text-neutral-900' : 'text-neutral-800'}`}>
        {value}
      </dd>
    </div>
  )
}

const bannerTones = {
  warning: 'bg-[#FCEFD3] text-[#8A5A0B]',
  success: 'bg-[#E8EDDA] text-[#4A5034]',
  danger: 'bg-[#FADDDD] text-[#B5352F]',
}

/** Pita informasi selebar halaman (kuning / hijau / merah). */
export function AdminBanner({ children, tone = 'warning' }) {
  if (!children) return null
  return (
    <p role="status" className={`rounded-2xl px-6 py-4 text-sm font-medium sm:text-[15px] ${bannerTones[tone]}`}>
      {children}
    </p>
  )
}

export function AdminNotice({ message, tone = 'error' }) {
  if (!message) return null
  const toneClass = tone === 'success' ? 'border-leaf bg-sage text-brand-green' : 'border-raspberry/30 bg-blush text-raspberry'
  return (
    <p role={tone === 'success' ? 'status' : 'alert'} className={`rounded-xl border px-4 py-3 text-sm font-medium ${toneClass}`}>
      {message}
    </p>
  )
}

/** Kotak gambar produk; bunga merah muda bila gambar tidak ada (seperti di Figma). */
export function ProductThumb({ src, alt = '', size = 'md', className = '' }) {
  const sizing = { sm: 'h-12 w-12 rounded-xl', md: 'h-16 w-16 rounded-2xl', lg: 'h-20 w-20 rounded-2xl' }[size]
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden bg-blush ${sizing} ${className}`}>
      {src ? (
        <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-1/2 w-1/2">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx="12" cy="7" rx="3.2" ry="4.6" fill="#F08DAE" transform={`rotate(${deg} 12 12)`} />
          ))}
          <circle cx="12" cy="12" r="2.6" fill="#F5C452" />
        </svg>
      )}
    </span>
  )
}

/** Toast di pojok kiri bawah konten (berhasil / gagal), hilang sendiri. */
export function AdminToast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(onClose, 6000)
    return () => window.clearTimeout(timer)
  }, [toast, onClose])

  if (!toast) return null
  const success = toast.tone !== 'error'
  return (
    <div
      role={success ? 'status' : 'alert'}
      className={`fixed bottom-6 left-4 right-4 z-50 flex max-w-xl items-center gap-4 rounded-2xl border-2 bg-white px-5 py-4 shadow-lg sm:left-auto sm:right-auto lg:left-[calc(14rem+2rem)] ${
        success ? 'border-spring-green' : 'border-raspberry'
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-bold ${
          success ? 'bg-sage text-spring-green' : 'bg-blush text-raspberry'
        }`}
      >
        {success ? '✓' : '!'}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-neutral-900">{toast.title}</p>
        {toast.message && <p className="mt-0.5 text-sm text-neutral-600">{toast.message}</p>}
      </div>
      <button type="button" onClick={onClose} aria-label="Tutup" className="shrink-0 px-1 text-neutral-400 hover:text-neutral-700">
        ×
      </button>
    </div>
  )
}

/** Modal konfirmasi bergaya Figma (ikon bulat di atas, judul raspberry). */
export function AdminModal({ open, icon, tone = 'success', title, description, children, onClose, labelledBy = 'admin-modal-title' }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => event.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 p-4"
      onMouseDown={(event) => event.target === event.currentTarget && onClose?.()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[28px] bg-white px-6 py-8 shadow-xl sm:px-10"
      >
        <span
          aria-hidden="true"
          className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full text-2xl font-bold ${
            tone === 'danger' ? 'bg-blush text-raspberry' : 'bg-sage text-spring-green'
          }`}
        >
          {icon ?? (tone === 'danger' ? '!' : '✓')}
        </span>
        <h2 id={labelledBy} className="mt-5 text-center font-display text-2xl font-bold text-raspberry sm:text-3xl">
          {title}
        </h2>
        {description && <p className="mt-3 text-center text-[15px] leading-6 text-neutral-600">{description}</p>}
        <div className="mt-6">{children}</div>
      </section>
    </div>
  )
}

export const adminButton = {
  primary:
    'inline-flex h-12 w-full items-center justify-center rounded-full bg-spring-green px-6 text-[15px] font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:bg-[#CBD2B8]',
  danger:
    'inline-flex h-12 w-full items-center justify-center rounded-full bg-raspberry px-6 text-[15px] font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50',
  outlineDanger:
    'inline-flex h-12 w-full items-center justify-center rounded-full border-2 border-raspberry bg-white px-6 text-[15px] font-semibold text-raspberry transition hover:bg-blush disabled:cursor-not-allowed disabled:border-[#F3BFD0] disabled:text-[#F0A9C0] disabled:hover:bg-white',
  outline:
    'inline-flex h-12 w-full items-center justify-center rounded-full border-2 border-spring-green bg-white px-4 text-[15px] font-semibold text-brand-green transition hover:bg-sage disabled:cursor-not-allowed disabled:opacity-50',
}
