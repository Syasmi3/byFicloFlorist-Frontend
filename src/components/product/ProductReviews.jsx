import { useCallback, useEffect, useState } from 'react'
import { createProductReview, getProductReviews } from '../../services/productService'

const AVATAR_COLORS = ['#d94e74', '#9e82b6', '#8a9a52', '#e09a3c', '#5f8fbf']
const stars = (n) => '★★★★★'.slice(0, Math.round(n)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(n))
const formatDate = (value) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(value))

/**
 * Ulasan pelanggan dari backend (GET /products/:id/reviews).
 * Pelanggan yang pesanannya sudah Selesai bisa menulis ulasan (canReview).
 * `preview` hanya dipakai di mode mock.
 */
export default function ProductReviews({ productId, preview }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ rating: 5, comment: '' })
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState('')

  const load = useCallback(() => {
    if (preview) return
    getProductReviews(productId)
      .then(setData)
      .catch((err) => setError(err.message))
  }, [productId, preview])

  useEffect(() => {
    load()
  }, [load])

  const summary = preview
    ? { average: preview.rating, count: preview.reviewCount, distribution: Object.fromEntries(preview.breakdown.map((b) => [b.stars, b.count])) }
    : data?.summary
  const items = preview
    ? preview.items.map((r, i) => ({ id: i, name: r.name, rating: 5, comment: r.text, variantLabel: r.size, color: r.color, date: r.date }))
    : data?.items ?? []

  async function submit(event) {
    event.preventDefault()
    setSending(true)
    setNotice('')
    try {
      await createProductReview(productId, form)
      setForm({ rating: 5, comment: '' })
      setNotice('Terima kasih! Ulasanmu sudah tampil.')
      load()
    } catch (err) {
      setNotice(err.message)
    } finally {
      setSending(false)
    }
  }

  if (error) return null
  if (!summary) return null

  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="mt-14 scroll-mt-24">
      <h2 id="reviews-heading" className="font-display text-2xl font-bold italic text-[#4A5034] sm:text-3xl">
        Ulasan Pelanggan
      </h2>
      {summary.count === 0 ? (
        <p className="mt-4 rounded-2xl border border-[#ebe2d8] bg-white px-5 py-5 text-xs text-[#6b7355] sm:px-7 sm:py-6 sm:text-sm">
          Belum ada ulasan untuk produk ini. Ulasan bisa ditulis pembeli setelah pesanannya selesai.
        </p>
      ) : (
        <div className="mt-5 grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-7">
          <div className="rounded-2xl border border-[#ebe2d8] bg-white px-6 py-6 sm:px-7 sm:py-7">
            <p className="font-display text-5xl font-bold leading-none text-[#4A5034] sm:text-6xl">{summary.average}</p>
            <p className="mt-2.5 text-sm sm:text-base">
              <span className="tracking-[2px] text-[#e9a629]" aria-hidden="true">{stars(summary.average)}</span>
              <span className="ml-2 text-xs text-[#6b7355] sm:text-sm">dari {summary.count} ulasan</span>
            </p>
            <ul className="mt-5 space-y-2.5">
              {[5, 4, 3, 2, 1].map((n) => {
                const count = summary.distribution?.[n] ?? 0
                return (
                  <li key={n} className="flex items-center gap-3 text-xs text-[#6b7355] sm:text-sm">
                    <span className="w-3">{n}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#ebe2d8]">
                      <span className="block h-full rounded-full bg-[#e9a629]" style={{ width: `${summary.count ? (count / summary.count) * 100 : 0}%` }} />
                    </span>
                    <span className="w-8 text-right">{count}</span>
                  </li>
                )
              })}
            </ul>
          </div>
          <ul className="divide-y divide-[#f1ece4] rounded-2xl border border-[#ebe2d8] bg-white px-5 sm:px-7">
            {items.map((review, i) => (
              <li key={review.id} className="flex gap-3.5 py-5 sm:gap-4 sm:py-6">
                <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white sm:h-11 sm:w-11 sm:text-base" style={{ backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length] }}>
                  {(review.name ?? '?').trim().charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-4">
                    <div>
                      <p className="text-sm font-bold text-[#2e3222] sm:text-base">{review.name}</p>
                      <p className="mt-0.5 text-xs text-[#e9a629]">
                        {stars(review.rating)}
                        <span className="text-[#6b7355]">{[review.variantLabel, review.color].filter(Boolean).map((x) => ` · ${x}`).join('')}</span>
                      </p>
                    </div>
                    <time className="shrink-0 text-xs text-[#8a8580]">{review.date ?? formatDate(review.createdAt)}</time>
                  </div>
                  {review.comment && <p className="mt-2 text-xs leading-6 text-[#4b5232] sm:text-sm">{review.comment}</p>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {data?.canReview && (
        <form onSubmit={submit} className="mt-6 rounded-2xl border border-[#ebe2d8] bg-white px-5 py-5 sm:px-7 sm:py-6">
          <p className="text-[17px] font-semibold text-[#2e3222]">Tulis ulasanmu</p>
          <div className="mt-3 flex gap-1" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={form.rating === n} aria-label={`${n} bintang`} onClick={() => setForm((f) => ({ ...f, rating: n }))} className={`text-3xl ${n <= form.rating ? 'text-[#e9a629]' : 'text-[#ddd5c8]'}`}>
                ★
              </button>
            ))}
          </div>
          <textarea
            value={form.comment}
            maxLength={600}
            onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
            placeholder="Ceritakan pengalamanmu dengan buket ini"
            className="mt-3 min-h-24 w-full rounded-xl border border-[#ebe2d8] px-4 py-3 text-base outline-none focus:border-spring-green"
          />
          <div className="mt-3 flex items-center justify-between gap-4">
            <p className="text-sm text-[#6b7355]" role="status">{notice}</p>
            <button type="submit" disabled={sending} className="h-12 rounded-xl bg-[#b3405b] px-6 text-[15px] font-semibold text-white disabled:opacity-60">
              {sending ? 'Mengirim...' : 'Kirim Ulasan'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
