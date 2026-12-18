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
    'flex h-8 w-8 items-center justify-center rounded-lg border border-[#EBE2D8] bg-white text-sm font-semibold text-[#4b5232] transition hover:bg-[#f5f7ea] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-white'

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-1.5">
      <button type="button" className={arrow} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Halaman sebelumnya">
        ‹
      </button>
      {pagesToShow(page, totalPages).map((item, index) =>
        item === '…' ? (
          <span key={`gap-${index}`} className="px-1 text-xs text-[#6b7355]" aria-hidden="true">…</span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={`h-8 min-w-8 rounded-lg px-2.5 text-xs font-semibold transition ${
              item === page
                ? 'border border-[#4A5034] bg-[#4A5034] text-white'
                : 'border border-[#EBE2D8] bg-white text-[#4b5232] hover:bg-[#f5f7ea]'
            }`}
          >
            {item}
          </button>
        )
      )}
      <button type="button" className={arrow} disabled={page === totalPages} onClick={() => onChange(page + 1)} aria-label="Halaman berikutnya">
        ›
      </button>
    </nav>
  )
}
