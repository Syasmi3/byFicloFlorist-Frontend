import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import flowerBackdrop from '../../assets/admin/ae9c3.png'
import { AdminNotice, AdminPageTitle, AdminStatusBadge, ProductThumb } from '../../components/admin/AdminOrderUI'
import { useAdminOrders } from '../../components/admin/adminOrderStore'
import { ORDER_TABS, formatDate, formatDateTime } from '../../services/adminOrderService'
import { formatRupiah } from '../../utils/format'

const PAGE_SIZE = 10

function StatCard({ value, label, note, tone }) {
  return (
    <article className={`relative isolate flex min-h-[130px] items-center gap-4 overflow-hidden rounded-3xl border border-white/70 px-6 py-5 shadow-sm ${tone}`}>
      <img src={flowerBackdrop} alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25" />
      <p className="text-4xl font-bold text-neutral-800 2xl:text-5xl">{value}</p>
      <div className="min-w-0">
        <p className="text-lg leading-snug text-neutral-800 2xl:text-2xl">{label}</p>
        <p className="mt-1 text-[15px] text-neutral-600">{note}</p>
      </div>
    </article>
  )
}

/** [1, 2, 3, '…', 52] */
function pageList(current, count) {
  if (count <= 6) return Array.from({ length: count }, (_, i) => i + 1)
  const pages = new Set([1, 2, 3, current - 1, current, current + 1, count])
  const sorted = [...pages].filter((p) => p >= 1 && p <= count).sort((a, b) => a - b)
  return sorted.flatMap((p, i) => (i && p - sorted[i - 1] > 1 ? ['…', p] : [p]))
}

export default function AdminOrdersPage() {
  const { orders, loading, error, total, counts, cards, loadOrders } = useAdminOrders()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const status = params.get('status') ?? ''
  const date = params.get('date') ?? ''
  const page = Number(params.get('page')) || 1
  const [search, setSearch] = useState(params.get('q') ?? '')
  const [query, setQuery] = useState(params.get('q') ?? '')
  const dateInput = useRef(null)

  // Ikuti pencarian dari kotak cari di header (?q=...).
  useEffect(() => {
    const q = params.get('q') ?? ''
    setSearch(q)
    setQuery(q)
  }, [params])

  // Tunda pencarian 350 ms supaya tidak memanggil API di tiap ketukan.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (search.trim() === query) return
      update({ q: search.trim(), page: '' })
    }, 350)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  useEffect(() => {
    loadOrders({ status, q: query, from: date, to: date, page, limit: PAGE_SIZE })
  }, [loadOrders, status, query, date, page])

  function update(changes) {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, String(value)) : next.delete(key)))
    setParams(next)
  }

  function reset() {
    setSearch('')
    setParams(new URLSearchParams())
  }

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const from = total ? (page - 1) * PAGE_SIZE + 1 : 0
  const to = Math.min(total, page * PAGE_SIZE)
  const cutoff = Number.isFinite(Number(cards.cutoffHour)) ? `${String(cards.cutoffHour).padStart(2, '0')}.00 WIB` : '—'

  return (
    <div className="space-y-6">
      <header>
        <AdminPageTitle>Pesanan</AdminPageTitle>
        <p className="mt-1 text-lg text-neutral-700">Kelola pesanan masuk, verifikasi pembayaran, dan status pengiriman</p>
      </header>

      <section aria-label="Ringkasan pesanan" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard value={cards.awaitingVerification ?? 0} label="Menunggu Verifikasi" note="Perlu diperiksa" tone="bg-[#FBE7EC]" />
        <StatCard
          value={cards.pendingPayment ?? 0}
          label="Menunggu Pembayaran"
          note={`Batas bayar ${cards.paymentDeadlineHours ?? 24} jam`}
          tone="bg-[#FCEFD3]"
        />
        <StatCard value={cards.processing ?? 0} label="Diproses" note="Siap dikirim hari ini" tone="bg-[#EEF1E3]" />
        <article className="relative isolate flex min-h-[130px] flex-col justify-center overflow-hidden rounded-3xl border border-white/70 bg-[#F7F4EF] px-6 py-5 shadow-sm">
          <img src={flowerBackdrop} alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25" />
          <p className="text-base text-neutral-800 2xl:text-lg">Cut-off pengiriman hari ini</p>
          <p className="mt-1 text-3xl font-bold text-spring-green 2xl:text-4xl">{cutoff}</p>
        </article>
      </section>

      <div role="tablist" aria-label="Filter status pesanan" className="flex gap-1 overflow-x-auto rounded-2xl border border-[#F3E2E6] bg-white p-1.5">
        {ORDER_TABS.map((tab) => {
          const selected = status === tab.code
          return (
            <button
              key={tab.label}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => update({ status: tab.code, page: '' })}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-[15px] transition ${
                selected ? 'bg-spring-green text-white' : 'text-neutral-800 hover:bg-sage'
              }`}
            >
              {tab.label}
              <span className={`rounded-full px-2 py-0.5 text-sm ${selected ? 'bg-white/25' : 'bg-[#F4F1EC] text-neutral-700'}`}>
                {counts[tab.countKey] ?? 0}
              </span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-4 px-0 sm:px-4">
        <label className="flex h-14 min-w-[260px] flex-1 items-center gap-4 rounded-full border border-[#F0D5DD] bg-white px-6">
          <svg aria-hidden="true" className="h-6 w-6 shrink-0 text-neutral-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="No. pesanan atau nama pelanggan"
            aria-label="Cari nomor pesanan atau nama pelanggan"
            className="w-full min-w-0 bg-transparent text-base text-neutral-900 outline-none placeholder:text-neutral-500"
          />
        </label>
        <div className="relative h-14 w-full sm:w-72">
          <button
            type="button"
            onClick={() => dateInput.current?.showPicker?.() ?? dateInput.current?.focus()}
            className="h-full w-full rounded-full border border-[#F0D5DD] bg-white px-6 text-base text-neutral-800 hover:bg-[#FFF8F9]"
          >
            {date ? formatDate(`${date}T00:00:00+07:00`) : 'Semua tanggal'}
          </button>
          <input
            ref={dateInput}
            type="date"
            value={date}
            onChange={(event) => update({ date: event.target.value, page: '' })}
            aria-label="Filter tanggal pesanan"
            className="pointer-events-none absolute inset-0 opacity-0"
          />
        </div>
        <button
          type="button"
          onClick={reset}
          className="h-14 w-full rounded-full border border-[#F0D5DD] bg-white px-10 text-base text-neutral-800 hover:bg-[#FFF8F9] sm:w-auto"
        >
          Atur Ulang
        </button>
      </div>

      <AdminNotice message={error} />

      <div className="overflow-hidden rounded-3xl border border-[#F3E2E6] bg-[#FFFDFB] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left">
            <thead className="bg-[#FBE7EC] text-[17px] text-brand-green">
              <tr>
                <th className="px-6 py-5 font-semibold">No. Pesanan</th>
                <th className="px-4 py-5 font-semibold">Pelanggan</th>
                <th className="px-4 py-5 font-semibold">Produk</th>
                <th className="px-4 py-5 text-center font-semibold">Tanggal</th>
                <th className="px-4 py-5 text-center font-semibold">Total</th>
                <th className="px-4 py-5 text-center font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E2E6]">
              {orders.map((order) => (
                <tr
                  key={order.resourceId}
                  tabIndex={0}
                  onClick={() => navigate(`/admin/pesanan/${order.resourceId}`)}
                  onKeyDown={(event) => event.key === 'Enter' && navigate(`/admin/pesanan/${order.resourceId}`)}
                  className="cursor-pointer transition hover:bg-[#FDF5F7] focus-visible:bg-[#FDF5F7] focus-visible:outline-none"
                >
                  <td className="px-6 py-5 whitespace-nowrap text-[15px] font-semibold text-neutral-700">{order.number}</td>
                  <td className="px-4 py-5 text-[15px] text-neutral-800">{order.customer}</td>
                  <td className="px-4 py-5">
                    <div className="flex items-center gap-4">
                      <ProductThumb src={order.productImage} alt="" size="md" className="shadow-sm" />
                      <span className="text-[15px] text-neutral-800">
                        {order.product}
                        {order.itemCount > 1 && <span className="text-neutral-500"> +{order.itemCount - 1}</span>}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-5 text-center text-[15px] text-neutral-700">{formatDateTime(order.createdAt)}</td>
                  <td className="whitespace-nowrap px-4 py-5 text-center text-[17px] font-bold text-neutral-800">{formatRupiah(order.totalAmount)}</td>
                  <td className="px-4 py-5 text-center">
                    <AdminStatusBadge status={order.status} className="px-5 py-2 text-[15px]" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {loading && orders.length === 0 && <p className="px-8 py-10 text-center text-neutral-600" role="status">Memuat pesanan...</p>}
        {!loading && orders.length === 0 && (
          <p className="px-8 py-10 text-center text-neutral-600">Tidak ada pesanan yang cocok dengan filter ini.</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 px-4 sm:px-8">
        <p className="text-[17px] text-neutral-700" aria-live="polite">
          Menampilkan {from}–{to} dari {total} pesanan
        </p>
        <nav aria-label="Halaman" className="flex items-center gap-2">
          {pageList(page, pageCount).map((p, i) =>
            p === '…' ? (
              <span key={`gap-${i}`} className="px-2 text-neutral-600">…</span>
            ) : (
              <button
                key={p}
                type="button"
                aria-current={p === page ? 'page' : undefined}
                onClick={() => update({ page: p === 1 ? '' : p })}
                className={`flex h-12 w-12 items-center justify-center rounded-full text-[17px] transition ${
                  p === page ? 'bg-spring-green text-white' : 'text-neutral-800 hover:bg-sage'
                }`}
              >
                {p}
              </button>
            )
          )}
        </nav>
      </div>
    </div>
  )
}
