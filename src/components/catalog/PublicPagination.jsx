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

export default function PublicPagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  const arrow =
    'flex h-9 w-9 items-center justify-center rounded-full text-lg font-bold text-neutral-800 transition hover:bg-blush disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent'

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-1 sm:gap-2">
      <button type="button" className={arrow} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        ‹
      </button>
      {pagesToShow(page, totalPages).map((item, index) =>
        item === '…' ? (
          <span key={`gap-${index}`} className="px-1 text-neutral-500" aria-hidden="true">…</span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={`h-9 min-w-9 rounded-full px-2 text-sm font-bold transition ${
              item === page ? 'bg-raspberry text-white' : 'text-neutral-800 hover:bg-blush'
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
