import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCustomerOrders } from '../context/useCustomerOrders'
import {
  getOrderStatus,
  isReceiptAvailable,
} from '../services/orderService'
import { formatRupiah } from '../utils/format'

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'waiting-payment', label: 'Menunggu pembayaran' },
  { id: 'processing', label: 'Diproses' },
  { id: 'completed', label: 'Selesai' },
  { id: 'closed', label: 'Kedaluwarsa / dibatalkan' },
]

const STATUS_LABELS = {
  'waiting-payment': 'Menunggu pembayaran',
  'pending-verification': 'Menunggu verifikasi admin',
  verified: 'Pembayaran terverifikasi',
  'payment-verified': 'Pembayaran terverifikasi',
  processing: 'Sedang diproses',
  preparing: 'Sedang disiapkan',
  shipped: 'Sedang dikirim',
  delivered: 'Selesai',
  completed: 'Selesai',
  expired: 'Pembayaran kedaluwarsa',
  cancelled: 'Dibatalkan',
  canceled: 'Dibatalkan',
  rejected: 'Pembayaran ditolak',
}

function formatDate(value) {
  const date = value?.length === 10
    ? new Date(`${value}T12:00:00+07:00`)
    : new Date(value)
  if (Number.isNaN(date.getTime())) return 'Tanggal belum tersedia'

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(date)
}

function statusStyle(status) {
  if (
    status === 'waiting-payment' ||
    status === 'pending-verification' ||
    status === 'expired' ||
    status === 'rejected'
  ) {
    return 'bg-[#f9ebef] text-[#9c354f]'
  }
  if (status === 'completed' || status === 'delivered') {
    return 'bg-[#f5f7ea] text-[#5b6540]'
  }
  if (status === 'cancelled' || status === 'canceled') {
    return 'bg-neutral-100 text-neutral-600'
  }
  return 'bg-[#edf2e2] text-[#58663a]'
}

function matchesFilter(order, filter, now) {
  const status = getOrderStatus(order, now)
  if (filter === 'all') return true
  if (filter === 'waiting-payment') {
    return status === filter || status === 'pending-verification'
  }
  if (filter === 'processing') {
    return ['verified', 'payment-verified', 'processing', 'preparing', 'shipped'].includes(status)
  }
  if (filter === 'completed') return ['completed', 'delivered'].includes(status)
  return ['expired', 'cancelled', 'canceled', 'rejected'].includes(status)
}

function OrderCard({ order, now }) {
  const status = getOrderStatus(order, now)
  const verified = isReceiptAvailable(order)

  return (
    <article
      id={`order-${order.id}`}
      className="scroll-mt-24 rounded-[20px] border border-[#ede6d6] bg-white p-4 sm:p-5"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ede6d6] pb-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-neutral-500">Nomor pesanan</p>
          <p className="mt-0.5 break-all text-sm font-bold text-[#454d31]">{order.id}</p>
          <p className="mt-1 text-xs text-neutral-500">
            Dibuat {formatDate(order.createdAt)}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(status)}`}>
          {STATUS_LABELS[status] ?? 'Pesanan diperbarui'}
        </span>
      </header>

      <ul className="divide-y divide-[#ede6d6]">
        {order.items.map((item) => (
          <li key={item.id} className="flex min-w-0 items-center gap-3 py-3">
            {item.image ? (
              <img
                src={item.image}
                alt=""
                className="h-14 w-14 shrink-0 rounded-xl object-cover sm:h-16 sm:w-16"
              />
            ) : (
              <span
                aria-hidden="true"
                className="h-14 w-14 shrink-0 rounded-xl bg-[#f5f7ea] sm:h-16 sm:w-16"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="break-words font-display text-sm font-bold italic text-[#454d31] sm:text-base">
                {item.name}
              </p>
              <p className="mt-1 text-xs text-neutral-600">{item.quantity} item</p>
            </div>
            <p className="shrink-0 text-right text-sm font-semibold text-[#b3405b]">
              {formatRupiah(item.price * item.quantity)}
            </p>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ede6d6] pt-3">
        <div className="text-xs text-neutral-600">
          <p>Jadwal pesanan: {formatDate(order.deliveryDate)}</p>
          {(status === 'waiting-payment' || status === 'pending-verification') && (
            <p className="mt-1 text-[#9c354f]">
              {status === 'pending-verification'
                ? 'Bukti pembayaran menunggu verifikasi admin'
                : `Batas pembayaran ${formatDate(order.paymentDeadlineAt)}`}
            </p>
          )}
        </div>
        <p className="font-display text-base font-bold italic text-[#b3405b]">
          Total {formatRupiah(order.total)}
        </p>
      </div>

      <footer className="mt-4 flex flex-wrap gap-2">
        {status === 'waiting-payment' && (
          <Link
            to={`/payment/${encodeURIComponent(order.resourceId || order.id)}`}
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#b3405b] px-4 text-sm font-bold text-white hover:brightness-95"
          >
            Bayar sekarang
          </Link>
        )}
        {status === 'pending-verification' && (
          <Link
            to={`/payment/${encodeURIComponent(order.resourceId || order.id)}`}
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#5b6540] px-4 text-sm font-semibold text-[#5b6540] hover:bg-[#f5f7ea]"
          >
            Lihat status pembayaran
          </Link>
        )}
        {verified && (
          <Link
            to={`/orders/${encodeURIComponent(order.resourceId || order.id)}/receipt`}
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#5b6540] px-4 text-sm font-semibold text-[#5b6540] hover:bg-[#f5f7ea]"
          >
            Lihat struk
          </Link>
        )}
      </footer>
    </article>
  )
}

export default function MyOrdersPage() {
  const { user, orders, error, loading } = useCustomerOrders()
  const [filter, setFilter] = useState('all')
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000)
    return () => window.clearInterval(timer)
  }, [])
  const filteredOrders = useMemo(
    () => orders.filter((order) => matchesFilter(order, filter, now)),
    [filter, now, orders]
  )

  return (
    <main className="min-h-[55vh] bg-ivory pb-10">
      <div className="mx-auto max-w-[1188px] px-4 pb-8 pt-6 sm:px-6 sm:pt-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-neutral-500">
          <Link to="/" className="hover:text-brand-green">Beranda</Link>
          <span aria-hidden="true" className="px-2">/</span>
          <span aria-current="page" className="font-medium text-brand-green">Pesanan Saya</span>
        </nav>

        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold italic text-[#454d31] sm:text-4xl">
              Pesanan Saya
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              Pantau status pesanan dan akses struk setelah pembayaran terverifikasi.
            </p>
          </div>
          <Link to="/catalog" className="text-sm font-semibold text-[#b3405b] hover:underline">
            Lanjut belanja →
          </Link>
        </header>

        {!user ? (
          <section className="mt-6 rounded-[20px] border border-[#ede6d6] bg-white px-5 py-10 text-center">
            <h2 className="font-display text-xl font-bold italic text-[#454d31]">
              Masuk untuk melihat pesanan
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Riwayat pesanan ditampilkan untuk akun yang sedang masuk.
            </p>
            <Link
              to="/signin"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#b3405b] px-6 font-semibold text-white"
            >
              Masuk
            </Link>
          </section>
        ) : loading ? (
          <p className="mt-6 text-sm text-neutral-600" role="status">Memuat pesanan...</p>
        ) : error ? (
          <p role="alert" className="mt-6 rounded-xl border border-raspberry/30 bg-white p-4 text-sm text-raspberry">
            {error}
          </p>
        ) : (
          <>
            <div className="mt-6 flex gap-2 overflow-x-auto pb-2" aria-label="Filter pesanan">
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={filter === item.id}
                  onClick={() => setFilter(item.id)}
                  className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition ${
                    filter === item.id
                      ? 'border-[#5b6540] bg-[#5b6540] text-white'
                      : 'border-[#d9d2be] bg-white text-[#5b6540] hover:bg-[#f5f7ea]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {filteredOrders.length > 0 ? (
              <section aria-label="Daftar pesanan" className="mt-4 grid gap-4">
                {filteredOrders.map((order) => (
                  <OrderCard key={order.id} order={order} now={now} />
                ))}
              </section>
            ) : (
              <section className="mt-4 rounded-[20px] border border-[#ede6d6] bg-white px-5 py-12 text-center">
                <h2 className="font-display text-2xl font-bold italic text-[#454d31]">
                  {orders.length === 0 ? 'Belum ada pesanan' : 'Tidak ada pesanan pada kategori ini'}
                </h2>
                <p className="mt-2 text-sm text-neutral-600">
                  {orders.length === 0
                    ? 'Pesananmu akan muncul di halaman ini setelah checkout.'
                    : 'Coba pilih kategori pesanan yang lain.'}
                </p>
                {orders.length === 0 && (
                  <Link
                    to="/catalog"
                    className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#b3405b] px-6 font-semibold text-white"
                  >
                    Jelajahi katalog
                  </Link>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </main>
  )
}
