import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getRecommendations } from '../services/recommendationService'
import { formatRupiah } from '../utils/format'

const INITIAL_FORM = { budget: '', theme: '', occasion: '' }

function errorMessage(error) {
  if (error?.status === 400) {
    return 'Periksa kembali budget, tema, dan momen yang kamu masukkan.'
  }
  if (error?.status === 401) {
    return 'Sesi login tidak valid. Silakan coba lagi.'
  }
  if (!error?.status) {
    return 'Belum dapat terhubung ke server. Periksa koneksi dan coba lagi.'
  }
  return error instanceof Error
    ? error.message
    : 'Rekomendasi belum dapat dimuat. Silakan coba lagi.'
}

export default function RecommendationPage() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [fieldErrors, setFieldErrors] = useState({})
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function setField(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
    setFieldErrors((current) => ({ ...current, [field]: '' }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const budget = Number(form.budget)
    const nextErrors = {
      budget:
        form.budget.trim() && Number.isFinite(budget) && budget > 0
          ? ''
          : 'Masukkan budget dalam rupiah yang lebih besar dari 0.',
      theme: form.theme.trim() ? '' : 'Masukkan tema yang kamu inginkan.',
      occasion: form.occasion.trim() ? '' : 'Masukkan momen yang ingin dirayakan.',
    }
    setFieldErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    setLoading(true)
    setError('')
    setResults(null)
    try {
      setResults(
        await getRecommendations({
          budget,
          theme: form.theme.trim(),
          occasion: form.occasion.trim(),
        })
      )
    } catch (requestError) {
      setError(errorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  const items = Array.isArray(results?.items) ? results.items : []

  return (
    <main className="min-h-[55vh] bg-ivory px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-[1188px]">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-green">
            Temukan bunga yang tepat
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold italic text-raspberry sm:text-4xl">
            Tanya Rekomendasi
          </h1>
          <p className="mt-3 text-sm leading-6 text-neutral-600 sm:text-base">
            Ceritakan budget, tema, dan momen spesialmu. Kami bantu mencari
            pilihan yang sesuai.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto mt-7 max-w-3xl rounded-2xl border border-[#ede6d6] bg-white p-4 shadow-sm sm:mt-8 sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-neutral-800">
              Budget (Rupiah)
              <input
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={form.budget}
                onChange={(event) => setField('budget', event.target.value)}
                placeholder="Contoh: 350000"
                aria-invalid={Boolean(fieldErrors.budget)}
                className="mt-2 h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm font-normal text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-spring-green focus:ring-2 focus:ring-spring-green/30"
              />
              {fieldErrors.budget && (
                <span className="mt-1 block text-xs font-normal text-raspberry" role="alert">
                  {fieldErrors.budget}
                </span>
              )}
            </label>

            <label className="block text-sm font-semibold text-neutral-800">
              Tema
              <input
                type="text"
                value={form.theme}
                onChange={(event) => setField('theme', event.target.value)}
                placeholder="Tema yang diinginkan"
                aria-invalid={Boolean(fieldErrors.theme)}
                className="mt-2 h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm font-normal text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-spring-green focus:ring-2 focus:ring-spring-green/30"
              />
              {fieldErrors.theme && (
                <span className="mt-1 block text-xs font-normal text-raspberry" role="alert">
                  {fieldErrors.theme}
                </span>
              )}
            </label>

            <label className="block text-sm font-semibold text-neutral-800 sm:col-span-2">
              Momen
              <input
                type="text"
                value={form.occasion}
                onChange={(event) => setField('occasion', event.target.value)}
                placeholder="Momen yang ingin dirayakan"
                aria-invalid={Boolean(fieldErrors.occasion)}
                className="mt-2 h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm font-normal text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-spring-green focus:ring-2 focus:ring-spring-green/30"
              />
              {fieldErrors.occasion && (
                <span className="mt-1 block text-xs font-normal text-raspberry" role="alert">
                  {fieldErrors.occasion}
                </span>
              )}
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-brand-gradient px-6 text-sm font-bold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {loading ? 'Mencari rekomendasi...' : 'Cari Rekomendasi'}
          </button>
        </form>

        {loading && (
          <p className="mt-6 text-center text-sm text-neutral-600" role="status">
            Sedang mencari pilihan untukmu...
          </p>
        )}

        {error && (
          <p
            className="mx-auto mt-6 max-w-3xl rounded-xl border border-raspberry/30 bg-blush px-4 py-3 text-sm text-raspberry"
            role="alert"
          >
            {error}
          </p>
        )}

        {results && !loading && (
          <section aria-label="Hasil rekomendasi" className="mt-8">
            {typeof results.message === 'string' && results.message && (
              <p
                className="mb-4 rounded-xl border border-[#ebe2d8] bg-white px-4 py-3 text-sm text-neutral-700"
                role="status"
              >
                {results.message}
              </p>
            )}
            {results.degraded === true && !results.message && (
              <p className="mb-4 rounded-xl border border-[#ebe2d8] bg-white px-4 py-3 text-sm text-neutral-700">
                Rekomendasi dibuat berdasarkan pilihan yang tersedia saat ini.
              </p>
            )}

            {items.length === 0 ? (
              <p className="rounded-xl bg-white/80 px-5 py-10 text-center text-sm font-medium text-brand-green">
                Belum ada rekomendasi yang cocok. Coba sesuaikan budget, tema,
                atau momenmu.
              </p>
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-[18px] lg:grid-cols-3">
                {items.map((product, index) => (
                  <li key={product.id ?? index}>
                    <article className="group flex h-full flex-col rounded-xl border border-[#f0cfd7] bg-white p-3 shadow-sm transition duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:shadow-raspberry/20 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <Link
                        to={`/catalog/${encodeURIComponent(product.id)}`}
                        className="block"
                      >
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name ?? ''}
                            loading="lazy"
                            className="aspect-square w-full rounded-lg object-cover"
                          />
                        ) : (
                          <span className="flex aspect-square w-full items-center justify-center rounded-lg bg-sage text-3xl text-brand-green" aria-hidden="true">
                            ✿
                          </span>
                        )}
                        <h2 className="mt-3 line-clamp-2 font-display text-base font-bold italic text-neutral-900 group-hover:text-raspberry">
                          {product.name}
                        </h2>
                      </Link>
                      <p className="mt-2 text-sm font-bold text-neutral-900">
                        {formatRupiah(product.price)}
                      </p>
                      {typeof product.reason === 'string' && product.reason && (
                        <p className="mt-2 text-sm leading-5 text-neutral-600">
                          {product.reason}
                        </p>
                      )}
                    </article>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </main>
  )
}
