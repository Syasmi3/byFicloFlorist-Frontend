import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import heroBouquet from '../assets/customer-home/hero-decoration.png'
import floralPattern from '../assets/pattern.png'
import deliveryPromiseIcon from '../assets/customer-home/delivery-promise.svg'
import heroArrowIcon from '../assets/customer-home/hero-arrow-right.svg'
import paymentClockIcon from '../assets/customer-home/order-payment-clock.svg'
import receiptIcon from '../assets/customer-home/order-receipt.svg'
import verifiedCheckIcon from '../assets/customer-home/order-verified-check.svg'
import summaryDeliveryIcon from '../assets/customer-home/summary-delivery-olive.svg'
import summaryFlowerBlushIcon from '../assets/customer-home/summary-flower-blush.svg'
import summaryFlowerOliveIcon from '../assets/customer-home/summary-flower-olive.svg'
import summaryFlowerRaspberryIcon from '../assets/customer-home/summary-flower-raspberry.svg'
import { useAuth } from '../context/AuthContext'
import { useCustomerOrders } from '../context/useCustomerOrders'
import { useCart } from '../context/useCart'
import { getOrderStatus, isReceiptAvailable } from '../services/orderService'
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
  'pending-verification': 2,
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
  const icons = {
    cart: summaryFlowerRaspberryIcon,
    orders: summaryDeliveryIcon,
    payment: summaryFlowerBlushIcon,
    bouquet: summaryFlowerOliveIcon,
  }
  const backgrounds = {
    cart: 'bg-[#f9ebef]',
    orders: 'bg-[#f2f4e8]',
    payment: 'bg-[#fcf2f3]',
    bouquet: 'bg-[#e7e9e3]',
  }

  return (
    <span
      className={`flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-lg p-[3px] md:h-[30px] md:w-[30px] md:p-1 xl:h-[38px] xl:w-[38px] xl:p-[5px] ${backgrounds[kind]}`}
      aria-hidden="true"
    >
      <img src={icons[kind]} alt="" />
    </span>
  )
}

function OrderCard({ order, now }) {
  const product = order.items[0]
  const receiptAvailable = isReceiptAvailable(order)
  const status = getOrderStatus(order, now)
  const deadlineExpired = status === 'expired'
  const currentStatus = deadlineExpired ? 'Kedaluwarsa' : {
    'waiting-payment': 'Menunggu Pembayaran',
    'pending-verification': 'Menunggu Verifikasi Admin',
    'payment-verified': 'Pembayaran Diverifikasi',
    processing: 'Diproses / Disiapkan',
    preparing: 'Diproses / Disiapkan',
    shipped: 'Dikirim',
    delivered: 'Selesai',
    completed: 'Selesai',
  }[status] ?? 'Pesanan Berjalan'
  const step = deadlineExpired ? 1 : STATUS_PROGRESS[status] ?? 1
  const paymentPending = status === 'waiting-payment'
  const total = Number.isFinite(order.total) ? order.total : order.subtotal

  return (
    <article className="flex min-w-0 flex-col gap-3 rounded-[20px] border border-[#ede6d6] bg-white p-4 md:min-h-[205px] md:p-4 lg:min-h-[232px] lg:gap-3 lg:p-5 xl:min-h-[290px] xl:gap-4 xl:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] font-bold leading-none text-[#6b7355] md:text-[10px] lg:text-[11px] xl:text-xs leading-[1]">
        <p className="min-w-0 truncate">No. Pesanan&nbsp; {order.id}</p>
        <span className={`rounded-full px-3 py-1.5 font-medium ${
          paymentPending || deadlineExpired
            ? 'bg-[#f3d3da] text-[#8e3048]'
            : 'bg-[#f5f7ea] text-[#5b6540]'
        } px-2 py-1 md:px-2.5 lg:px-3 lg:py-1.5`}>
          {currentStatus}
        </span>
      </div>

      <div className="flex min-w-0 items-center gap-3 xl:gap-4">
        <div className="h-[62px] w-[62px] shrink-0 overflow-hidden rounded-[14px] bg-[#f5f7ea] lg:h-[70px] lg:w-[70px] xl:h-[88px] xl:w-[88px]">
          {product?.image && (
            <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-sm font-bold italic text-[#454d31] md:text-base lg:text-lg xl:text-xl">
            {product?.name ?? 'Pesanan bunga'}
          </h3>
          <p className="mt-1 truncate text-[10px] text-[#6b7355] lg:text-[11px] xl:text-xs">
            {product?.quantity ?? 0} item
            {order.recipient ? ` · Penerima: ${order.recipient}` : ''}
          </p>
          <p className="mt-0.5 truncate text-[10px] text-[#6b7355] lg:text-[11px] xl:text-xs">
            {formatDeliveryDate(order.deliveryDate)}
          </p>
        </div>
        <p className="shrink-0 text-right text-sm font-bold text-[#b3405b] md:text-base xl:text-xl">
          {formatRupiah(total)}
        </p>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[9px] leading-none text-[#6b7355] xl:text-xs leading-[1]">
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
              className={`h-1 flex-1 rounded-full xl:h-1.5 ${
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

      <div className="flex flex-wrap items-center gap-2 xl:gap-3">
        {paymentPending && (
          <Link
            to={`/payment/${encodeURIComponent(order.resourceId || order.id)}`}
            className="inline-flex min-h-8 items-center justify-center rounded-lg bg-[#b3405b] px-3 text-[10px] font-bold text-white hover:brightness-95 md:px-4 md:text-xs xl:min-h-11 xl:px-6 xl:text-base"
          >
            Bayar Sekarang
          </Link>
        )}
        {receiptAvailable && (
          <Link
            to={`/orders/${encodeURIComponent(order.resourceId || order.id)}/receipt`}
            className="inline-flex min-h-8 items-center justify-center gap-1 rounded-lg bg-[#5b6540] px-3 text-[10px] font-bold text-white hover:brightness-95 md:px-3 md:text-xs xl:min-h-11 xl:gap-2 xl:px-6 xl:text-base"
          >
            Lihat Struk Digital
            <img src={receiptIcon} alt="" aria-hidden="true" />
          </Link>
        )}
        <Link
          to={`/orders#order-${encodeURIComponent(order.id)}`}
          className="inline-flex min-h-8 items-center justify-center rounded-lg border-2 border-[#5b6540] px-3 text-[10px] font-medium text-[#5b6540] hover:bg-[#f5f7ea] md:px-3 md:text-xs xl:min-h-11 xl:px-6 xl:text-base"
        >
          Lihat Detail
        </Link>
        {paymentPending && (
          <p className="ml-auto inline-flex items-center gap-1.5 text-[9px] font-bold text-[#b3405b] xl:text-xs">
            <img src={paymentClockIcon} alt="" aria-hidden="true" />
            Batas bayar {countdown(order.paymentDeadlineAt, now)}
          </p>
        )}
        {receiptAvailable && (
          <p className="ml-auto inline-flex max-w-[96px] items-center gap-1.5 text-[9px] font-bold leading-tight text-[#5b6540] md:max-w-[96px] xl:max-w-none xl:text-xs">
            <img src={verifiedCheckIcon} alt="" aria-hidden="true" />
            Pembayaran terverifikasi
          </p>
        )}
      </div>
    </article>
  )
}

export default function CustomerHomePage() {
  const { user } = useAuth()
  const {
    orders: customerOrders,
    error: ordersError,
    loading: ordersLoading,
  } = useCustomerOrders()
  const { itemCount, subtotal } = useCart()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const activeOrders = customerOrders.filter(
    (order) => !['completed', 'delivered', 'cancelled', 'expired'].includes(getOrderStatus(order, now))
  )
  const unpaidOrders = customerOrders.filter(
    (order) => getOrderStatus(order, now) === 'waiting-payment'
  )
  const processingOrders = activeOrders.filter(
    (order) => !['waiting-payment', 'expired'].includes(getOrderStatus(order, now))
  )

  return (
    <main className="min-h-[55vh] bg-ivory">
      <div className="mx-auto w-full max-w-[1204px] space-y-3.5 px-4 pb-0 md:space-y-3.5 md:px-[4.5vw] lg:space-y-4 xl:space-y-5 xl:px-5">
        <section
          className="relative flex min-h-[190px] items-center overflow-hidden rounded-[20px] bg-[#fcf2f3] px-5 py-6 md:px-8 lg:min-h-[216px] lg:py-7 xl:min-h-[271px] xl:px-10 xl:py-10"
          style={{
            backgroundImage: `linear-gradient(rgba(252, 242, 243, 0.72), rgba(252, 242, 243, 0.72)), url(${floralPattern})`,
            backgroundPosition: 'center',
            backgroundSize: 'cover, min(760px, 59.375vw)',
          }}
        >
          <div className="relative z-10 max-w-[78%] sm:max-w-[78%] xl:max-w-[72%]">
            <p className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[9px] font-bold text-raspberry md:text-[10px] lg:text-[11px] xl:text-xs">
              <img src={deliveryPromiseIcon} alt="" aria-hidden="true" />
              Order sebelum 14:00 WIB untuk pengiriman hari ini
            </p>
            <h1 className="mt-2 font-display text-xl font-bold italic leading-tight text-[#626b45] md:text-xl lg:text-[26px] xl:text-[32px]">
              Halo, {displayName(user)}! Mau pesan bunga apa hari ini?
            </h1>
            <p className="mt-2 hidden text-sm text-[#626b45] sm:block sm:text-sm lg:text-base xl:text-xl">
              Lanjutkan pesananmu, cek status pengiriman, atau rangkai buket impianmu sendiri.
            </p>
            <Link
              to="/catalog"
              className="mt-4 inline-flex min-h-10 items-center gap-3 rounded-[12px] bg-brand-gradient px-4 text-sm font-bold text-white md:min-h-10 md:text-base lg:min-h-11 xl:min-h-14 xl:gap-4 xl:px-5 xl:text-2xl"
            >
              Jelajahi Katalog
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white xl:h-8 xl:w-8" aria-hidden="true">
                <img src={heroArrowIcon} alt="" />
              </span>
            </Link>
          </div>
          <img
            src={heroBouquet}
            alt=""
            className="absolute -bottom-5 -right-7 h-[150px] w-[150px] object-contain sm:left-[72%] sm:right-auto sm:top-[-42%] sm:h-[161%] sm:w-[28%]"
          />
        </section>

        <section aria-label="Ringkasan akun" className="grid grid-cols-2 gap-5 md:grid-cols-4 md:gap-6 xl:gap-8">
          <Link to="/cart" className="flex min-h-[76px] items-center gap-3 rounded-xl border-2 border-[#ede6d6] bg-white p-3 transition hover:border-[#d9d2be] lg:min-h-[84px] lg:p-4 xl:min-h-[108px] xl:gap-4 xl:p-5">
            <SummaryIcon kind="cart" />
            <span className="min-w-0">
              <span className="block text-[10px] text-neutral-500 xl:text-xs">Keranjang Saya</span>
              <span className="block truncate font-display text-lg font-bold italic leading-none text-[#7c884c] lg:text-xl xl:text-2xl">{itemCount} Item</span>
              <span className="block truncate text-[9px] font-bold text-[#626b45] lg:text-[10px] xl:text-xs">Subtotal {formatRupiah(subtotal)}</span>
            </span>
          </Link>
          <Link to="/orders" className="flex min-h-[76px] items-center gap-3 rounded-xl border-2 border-[#ede6d6] bg-white p-3 transition hover:border-[#d9d2be] lg:min-h-[84px] lg:p-4 xl:min-h-[108px] xl:gap-4 xl:p-5">
            <SummaryIcon kind="orders" />
            <span className="min-w-0">
              <span className="block text-[10px] text-neutral-500 xl:text-xs">Pesanan Berjalan</span>
              <span className="block truncate font-display text-lg font-bold italic leading-none text-[#7c884c] lg:text-xl xl:text-2xl">{activeOrders.length} Pesanan</span>
              <span className="block truncate text-[9px] font-bold text-[#626b45] lg:text-[10px] xl:text-xs">{processingOrders.length} sedang diproses</span>
            </span>
          </Link>
          <Link to="/orders" className="flex min-h-[76px] items-center gap-3 rounded-xl border-2 border-[#ede6d6] bg-white p-3 transition hover:border-[#d9d2be] lg:min-h-[84px] lg:p-4 xl:min-h-[108px] xl:gap-4 xl:p-5">
            <SummaryIcon kind="payment" />
            <span className="min-w-0">
              <span className="block text-[10px] text-neutral-500 xl:text-xs">Perlu Dibayar</span>
              <span className="block truncate font-display text-lg font-bold italic leading-none text-[#7c884c] lg:text-xl xl:text-2xl">{unpaidOrders.length} Pesanan</span>
              <span className="block truncate text-[9px] font-bold text-[#626b45] lg:text-[10px] xl:text-xs">
                {unpaidOrders[0] ? `Sisa waktu ${countdown(unpaidOrders[0].paymentDeadlineAt, now)}` : 'Tidak ada pembayaran'}
              </span>
            </span>
          </Link>
          <Link to="/custom-bouquet" className="flex min-h-[76px] items-center gap-3 rounded-xl border-2 border-[#ede6d6] bg-white p-3 transition hover:border-[#d9d2be] lg:min-h-[84px] lg:p-4 xl:min-h-[108px] xl:gap-4 xl:p-5">
            <SummaryIcon kind="bouquet" />
            <span className="min-w-0">
              <span className="block text-[10px] text-neutral-500 xl:text-xs">Custom Bouquet</span>
              <span className="block truncate font-display text-lg font-bold italic leading-none text-[#7c884c] lg:text-xl xl:text-2xl">{CUSTOM_BOUQUETS.length} Design</span>
              <span className="block truncate text-[9px] font-bold text-[#626b45] lg:text-[10px] xl:text-xs">Siap checkout</span>
            </span>
          </Link>
        </section>

        <section id="orders" className="scroll-mt-24">
          <header className="mb-2 flex items-end justify-between gap-3">
            <h2 className="font-display text-lg font-bold italic leading-none text-[#626b45] md:text-xl xl:text-2xl">
              Track Your Order
            </h2>
            <Link to="/orders" className="shrink-0 text-sm text-raspberry hover:underline md:text-base xl:text-xl">
              See All Order <span aria-hidden="true">→</span>
            </Link>
          </header>

          {ordersLoading ? (
            <p className="rounded-xl border border-[#ede6d6] bg-white p-4 text-sm text-neutral-600" role="status">
              Memuat pesanan...
            </p>
          ) : ordersError ? (
            <p role="alert" className="rounded-xl border border-raspberry/30 bg-white p-4 text-sm text-raspberry">
              {ordersError}
            </p>
          ) : activeOrders.length > 0 ? (
            <div className={`grid gap-3 xl:gap-[17px] ${activeOrders.length > 1 ? 'md:grid-cols-2' : ''}`}>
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
