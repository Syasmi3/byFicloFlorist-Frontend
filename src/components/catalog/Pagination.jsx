function pagesToShow(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages = new Set([1, total, current, current - 1, current + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b)
  const result = []
  sorted.forEach((page, i) => {
    if (i > 0 && page - sorted[i - 1] > 1) result.push('…')
    result.push(page)
  })
  return result
}

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  const arrow =
    'flex h-6 w-6 items-center justify-center rounded-md border border-[#ebe2d8] bg-white text-sm font-bold text-[#4b5232] transition hover:bg-[#f5f7ea] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-white'

  return (
    <nav aria-label="Pagination" className="mt-5 flex items-center justify-center gap-1">
      <button type="button" className={arrow} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        ‹
      </button>
      {pagesToShow(page, totalPages).map((item, index) =>
        item === '…' ? (
          <span key={`gap-${index}`} className="px-1 text-xs text-neutral-500" aria-hidden="true">…</span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={`h-6 min-w-6 rounded-md border border-[#ebe2d8] px-1 text-xs font-medium transition ${
              item === page ? 'border-[#4b5232] bg-[#4b5232] text-white' : 'bg-white text-[#2e3222] hover:bg-[#f5f7ea]'
            }`}
          >
            {item}
          </button>
        )
      )}
      <button type="button" className={arrow} disabled={page === totalPages} onClick={() => onChange(page + 1)} aria-label="Next page">
        ›
      </button>
    </nav>
  )
}