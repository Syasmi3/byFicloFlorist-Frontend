const statusStyles = {
  'Menunggu Pembayaran': 'bg-ivory text-brand-green',
  'Menunggu Verifikasi': 'bg-blush text-raspberry',
  Diproses: 'bg-sage text-brand-green',
  Dikirim: 'bg-moss text-brand-green',
  Selesai: 'bg-sage text-brand-green',
  Terbit: 'bg-sage text-brand-green',
  Ditolak: 'bg-blush text-raspberry',
  Kedaluwarsa: 'bg-blush text-raspberry',
}

export function AdminStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-semibold ${
        statusStyles[status] ?? 'bg-ivory text-neutral-700'
      }`}
    >
      {status}
    </span>
  )
}

export function AdminCard({ title, description, children, className = '' }) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-moss bg-white p-4 shadow-sm sm:p-5 ${className}`}
    >
      {title && (
        <div className="mb-4">
          <h2 className="font-display text-lg font-bold italic text-raspberry">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-sm leading-6 text-neutral-600">{description}</p>
          )}
        </div>
      )}
      {children}
    </section>
  )
}

export function AdminInfoRow({ label, value, strong = false }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <dt className="min-w-0 text-neutral-600">{label}</dt>
      <dd
        className={`max-w-[65%] text-right ${
          strong ? 'font-bold text-neutral-900' : 'font-medium text-neutral-800'
        }`}
      >
        {value}
      </dd>
    </div>
  )
}

export function AdminNotice({ message, tone = 'error' }) {
  if (!message) return null
  const toneClass =
    tone === 'success'
      ? 'border-leaf bg-sage text-brand-green'
      : 'border-raspberry/30 bg-blush text-raspberry'

  return (
    <p
      role={tone === 'success' ? 'status' : 'alert'}
      className={`rounded-xl border px-4 py-3 text-sm font-medium ${toneClass}`}
    >
      {message}
    </p>
  )
}

