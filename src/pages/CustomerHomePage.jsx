import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import heroBouquet from '../assets/customer-home/hero-decoration.png'
import floralPattern from '../assets/pattern.png'
import { useAuth } from '../context/AuthContext'
import { useCustomerOrders } from '../context/useCustomerOrders'
import { useCart } from '../context/useCart'
import { formatRupiah } from '../utils/format'
import { CUSTOM_BOUQUETS } from '../data/customBouquets'

const STATUS_STEPS = [
  'Menunggu Pembayaran',
  'Pembayaran Diverifikasi',
  'Diproses / Disiapkan',
  'Dikirim',
  'Selesai',
  'Ulasan',
]

const STATUS_PROGRESS = {
  'waiting-payment': 1,
  'payment-verified': 2,
  processing: 3,
  preparing: 3,
  shipped: 4,
  delivered: 5,
  completed: 6,
}

function displayName(user) {
  const name = user?.name ?? user?.fullName ?? user?.email?.split('@')[0] ?? 'Pelanggan'
  return name
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function formatDeliveryDate(value) {
  if (!value) return 'Jadwal pengiriman menunggu konfirmasi'
  return `Kirim ${new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(`${value}T12:00:00+07:00`))}`
}

function countdown(deadline, now) {
  const seconds = Math.max(0, Math.floor((Date.parse(deadline) - now) / 1000))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60
  return [hours, minutes, remainingSeconds]
    .map((part) => String(part).padStart(2, '0'))
    .join(':')
}

function SummaryIcon({ kind }) {
  const path =
    kind === 'orders'
      ? 'M3 7h12v10H3z M15 10h4l3 3v4h-7z M7 20a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z M18 20a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'
      : kind === 'cart'
        ? 'M3 4h2l2.2 11h11.3L21 8H6 M9 20h.01 M18 20h.01'
        : 'M12 3v18 M3 12h18 M5.6 5.6l12.8 12.8 M18.4 5.6 5.6 18.4'

  return (
    <span
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f9ebef] text-raspberry"
      aria-hidden="true"
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </span>
  )
}

function OrderCard({ order, now }) {
  const product = order.items[0]
  const deadlineExpired =
    order.status === 'waiting-payment' &&
    Date.parse(order.paymentDeadlineAt) <= now
  const currentStatus = deadlineExpired ? 'Kedaluwarsa' : {
    'waiting-payment': 'Menunggu Pembayaran',
    'payment-verified': 'Pembayaran Diverifikasi',
    processing: 'Diproses / Disiapkan',
    preparing: 'Diproses / Disiapkan',
    shipped: 'Dikirim',
    delivered: 'Selesai',
    completed: 'Selesai',
  }[order.status] ?? 'Pesanan Berjalan'
  const step = deadlineExpired ? 1 : STATUS_PROGRESS[order.status] ?? 1
  const paymentPending = order.status === 'waiting-payment' && !deadlineExpired
  const total = Number.isFinite(order.total) ? order.total : order.subtotal

  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-[20px] border border-[#ede6d6] bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold text-[#6b7355] sm:text-xs">
        <p className="min-w-0 truncate">No. Pesanan&nbsp; {order.id}</p>
        <span className={`rounded-full px-3 py-1.5 font-medium ${
          paymentPending || deadlineExpired
            ? 'bg-[#f3d3da] text-[#8e3048]'
            : 'bg-[#f5f7ea] text-[#5b6540]'
        }`}>
          {currentStatus}
        </span>
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <div className="h-[68px] w-[68px] shrink-0 overflow-hidden rounded-[14px] bg-[#f5f7ea] sm:h-[76px] sm:w-[76px]">
          {product?.image && (
            <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-base font-bold italic text-[#454d31] sm:text-lg">
            {product?.name ?? 'Pesanan bunga'}
          </h3>
          <p className="mt-1 truncate text-[11px] text-[#6b7355]">
            {product?.quantity ?? 0} item
            {order.recipient ? ` · Penerima: ${order.recipient}` : ''}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-[#6b7355]">
            {formatDeliveryDate(order.deliveryDate)}
          </p>
        </div>
        <p className="shrink-0 text-right text-sm font-bold text-[#b3405b] sm:text-lg">
          {formatRupiah(total)}
        </p>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[10px] text-[#6b7355]">
          <span>Langkah {step} dari 6</span>
          <span className={`text-right font-bold ${
            paymentPending || deadlineExpired ? 'text-[#b3405b]' : 'text-[#5b6540]'
          }`}>
            {currentStatus}
          </span>
        </div>
        <div className="flex gap-1" aria-label={`Langkah ${step} dari 6`}>
          {STATUS_STEPS.map((label, index) => (
            <span
              key={label}
              className={`h-1 flex-1 rounded-full ${
                index < step
                  ? paymentPending || deadlineExpired
                    ? 'bg-[#b3405b]'
                    : 'bg-[#5b6540]'
                  : 'bg-[#efebe0]'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {paymentPending && (
          <Link
            to={`/checkout?order=${encodeURIComponent(order.id)}`}
            className="inline-flex min-h-9 items-center justify-center rounded-lg bg-[#b3405b] px-4 text-xs font-bold text-white hover:brightness-95 sm:min-h-10 sm:px-5 sm:text-sm"
          >
            Bayar Sekarang
          </Link>
        )}
        <Link
          to={`/orders#order-${encodeURIComponent(order.id)}`}
          className="inline-flex min-h-9 items-center justify-center rounded-lg border-2 border-[#5b6540] px-4 text-xs font-medium text-[#5b6540] hover:bg-[#f5f7ea] sm:min-h-10 sm:px-5 sm:text-sm"
        >
          Lihat Detail
        </Link>
        {paymentPending && (
          <p className="ml-auto text-[10px] font-bold text-[#b3405b] sm:text-xs">
            Batas bayar {countdown(order.paymentDeadlineAt, now)}
          </p>
        )}
      </div>
    </article>
  )
}

export default function CustomerHomePage() {
  const { user } = useAuth()
  const { orders: customerOrders, error: ordersError } = useCustomerOrders()
  const { itemCount, subtotal } = useCart()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const activeOrders = customerOrders.filter(
    (order) =>
      !['completed', 'delivered', 'cancelled', 'expired'].includes(order.status) &&
      !(
        order.status === 'waiting-payment' &&
        order.paymentDeadlineAt &&
        Date.parse(order.paymentDeadlineAt) <= now
      )
  )
  const unpaidOrders = customerOrders.filter(
    (order) =>
      order.status === 'waiting-payment' &&
      Date.parse(order.paymentDeadlineAt) > now
  )
  const processingOrders = activeOrders.filter(
    (order) => !['waiting-payment', 'expired'].includes(order.status)
  )

  return (
    <main className="min-h-[55vh] bg-ivory pb-6">
      <div className="mx-auto max-w-[1188px] space-y-4 px-4 pb-6 pt-3 sm:space-y-5 sm:px-6 sm:pt-4">
        <section
          className="relative flex min-h-[190px] items-center overflow-hidden rounded-[20px] bg-[#fcf2f3] px-5 py-6 sm:min-h-[216px] sm:px-8 lg:px-10"
          style={{ backgroundImage: `url(${floralPattern})`, backgroundPosition: 'center', backgroundSize: '540px' }}
        >
          <div className="relative z-10 max-w-[72%] sm:max-w-[70%]">
            <p className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[9px] font-bold text-raspberry sm:text-[11px]">
              <span aria-hidden="true">❀</span>
              Order sebelum 14:00 WIB untuk pengiriman hari ini
            </p>
            <h1 className="mt-2 font-display text-xl font-bold italic leading-tight text-[#626b45] sm:text-2xl lg:text-[30px]">
              Halo, {displayName(user)}! Mau pesan bunga apa hari ini?
            </h1>
            <p className="mt-2 hidden text-sm text-[#626b45] sm:block sm:text-base">
              Lanjutkan pesananmu, cek status pengiriman, atau rangkai buket impianmu sendiri.
            </p>
            <Link
              to="/catalog"
              className="mt-4 inline-flex min-h-10 items-center gap-3 rounded-[12px] bg-brand-gradient px-4 text-sm font-bold text-white sm:min-h-11 sm:px-5 sm:text-base"
            >
              Jelajahi Katalog
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-lg text-[#7c884c]" aria-hidden="true">
                →
              </span>
            </Link>
          </div>
          <img
            src={heroBouquet}
            alt=""
            className="absolute -bottom-5 -right-7 h-[150px] w-[150px] object-contain sm:left-[72%] sm:right-auto sm:top-[-42%] sm:h-[161%] sm:w-[28%]"
          />
        </section>

        <section aria-label="Ringkasan akun" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Link to="/cart" className="flex min-h-[82px] items-center gap-3 rounded-xl border border-[#ede6d6] bg-white p-3 transition hover:border-[#d9d2be] sm:p-4">
            <SummaryIcon kind="cart" />
            <span className="min-w-0">
              <span className="block text-[10px] text-neutral-500 sm:text-xs">Keranjang Saya</span>
              <span className="block truncate font-display text-lg font-bold italic text-[#7c884c] sm:text-xl">{itemCount} Item</span>
              <span className="block truncate text-[9px] font-bold text-[#626b45] sm:text-[10px]">Subtotal {formatRupiah(subtotal)}</span>
            </span>
          </Link>
          <Link to="/orders" className="flex min-h-[82px] items-center gap-3 rounded-xl border border-[#ede6d6] bg-white p-3 transition hover:border-[#d9d2be] sm:p-4">
            <SummaryIcon kind="orders" />
            <span className="min-w-0">
              <span className="block text-[10px] text-neutral-500 sm:text-xs">Pesanan Berjalan</span>
              <span className="block truncate font-display text-lg font-bold italic text-[#7c884c] sm:text-xl">{activeOrders.length} Pesanan</span>
              <span className="block truncate text-[9px] font-bold text-[#626b45] sm:text-[10px]">{processingOrders.length} sedang diproses</span>
            </span>
          </Link>
          <Link to="/orders" className="flex min-h-[82px] items-center gap-3 rounded-xl border border-[#ede6d6] bg-white p-3 transition hover:border-[#d9d2be] sm:p-4">
            <SummaryIcon kind="orders" />
            <span className="min-w-0">
              <span className="block text-[10px] text-neutral-500 sm:text-xs">Perlu Dibayar</span>
              <span className="block truncate font-display text-lg font-bold italic text-[#7c884c] sm:text-xl">{unpaidOrders.length} Pesanan</span>
              <span className="block truncate text-[9px] font-bold text-[#626b45] sm:text-[10px]">
                {unpaidOrders[0] ? `Sisa waktu ${countdown(unpaidOrders[0].paymentDeadlineAt, now)}` : 'Tidak ada pembayaran'}
              </span>
            </span>
          </Link>
          <Link to="/custom-bouquet" className="flex min-h-[82px] items-center gap-3 rounded-xl border border-[#ede6d6] bg-white p-3 transition hover:border-[#d9d2be] sm:p-4">
            <SummaryIcon kind="bouquet" />
            <span className="min-w-0">
              <span className="block text-[10px] text-neutral-500 sm:text-xs">Custom Bouquet</span>
              <span className="block truncate font-display text-lg font-bold italic text-[#7c884c] sm:text-xl">{CUSTOM_BOUQUETS.length} Design</span>
              <span className="block truncate text-[9px] font-bold text-[#626b45] sm:text-[10px]">Siap checkout</span>
            </span>
          </Link>
        </section>

        <section id="orders" className="scroll-mt-24">
          <header className="mb-2 flex items-end justify-between gap-3">
            <h2 className="font-display text-xl font-bold italic text-[#626b45] sm:text-2xl">
              Track Your Order
            </h2>
            <Link to="/orders" className="shrink-0 text-sm text-raspberry hover:underline sm:text-base">
              See All Order <span aria-hidden="true">→</span>
            </Link>
          </header>

          {ordersError ? (
            <p role="alert" className="rounded-xl border border-raspberry/30 bg-white p-4 text-sm text-raspberry">
              {ordersError}
            </p>
          ) : activeOrders.length > 0 ? (
            <div className={`grid gap-3 ${activeOrders.length > 1 ? 'lg:grid-cols-2' : ''}`}>
              {activeOrders.slice(0, 2).map((order) => (
                <OrderCard key={order.id} order={order} now={now} />
              ))}
            </div>
          ) : (
            <div className="rounded-[20px] border border-[#ede6d6] bg-white px-5 py-8 text-center">
              <p className="font-display text-lg font-bold italic text-[#626b45]">
                Belum ada pesanan berjalan
              </p>
              <p className="mt-1 text-sm text-neutral-600">
                Pesanan aktifmu akan muncul di sini.
              </p>
              <Link to="/catalog" className="mt-3 inline-flex text-sm font-semibold text-raspberry hover:underline">
                Lihat katalog bunga
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
