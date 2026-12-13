import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import flowerBackdrop from '../../assets/admin/ae9c3.png'
import totalOrdersIcon from '../../assets/admin/27a67.svg'
import pendingOrdersIcon from '../../assets/admin/63d05.svg'
import revenueIcon from '../../assets/admin/d4b3f.svg'
import productsIcon from '../../assets/admin/23c3e.svg'
import cutoffIcon from '../../assets/admin/156ff.svg'
import orderIcon from '../../assets/admin/ef85d.svg'
import bestSellerIcon from '../../assets/admin/aac1b.svg'
import lowStockIcon from '../../assets/admin/45728.svg'
import {
  AdminInfoRow,
  AdminNotice,
  AdminStatusBadge,
} from '../../components/admin/AdminOrderUI'
import { getAdminOverview, mapAdminOrder } from '../../services/adminOrderService'
import { formatRupiah } from '../../utils/format'

function getTodayLabel() {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date())
}

const summaryIcons = [totalOrdersIcon, pendingOrdersIcon, revenueIcon, productsIcon]
const summaryLabels = ['Total Pesanan', 'Menunggu Verifikasi', 'Total Pendapatan', 'Total Produk']
const summaryCardStyles = [
  'border-leaf/50 bg-sage',
  'border-raspberry/20 bg-blush',
  'border-moss bg-ivory',
  'border-leaf/50 bg-moss',
]

function entriesOf(value) {
  if (Array.isArray(value)) return value
  if (value && typeof value === 'object') {
    if (Array.isArray(value.items)) return value.items
    return Object.values(value)
  }
  return []
}

function displayValue(value) {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'object') return '—'
  return String(value)
}

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getAdminOverview()
      .then((data) => {
        if (active) setOverview(data)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const rawCards = entriesOf(overview?.cards)
  const summaryCards = rawCards.slice(0, 4).map((card, index) => ({
    label: card?.label ?? summaryLabels[index],
    value: displayValue(
      typeof card === 'object' && card !== null
        ? card.value ?? card.total ?? card.amount
        : card
    ),
    note: card?.note ?? card?.description ?? '',
  }))
  const recentOrders = entriesOf(overview?.recentOrders).map(mapAdminOrder)
  const bestSellers = entriesOf(overview?.topProducts).map((product) => ({
    name: product?.name ?? product?.productName ?? '—',
    sold: product?.sold ?? product?.quantitySold ?? '',
    revenue: product?.revenue ?? product?.totalRevenue ?? '',
  }))
  const maximumSold = Math.max(
    1,
    ...bestSellers.map((product) => Number(product.sold) || 0)
  )
  const lowStockItems = entriesOf(overview?.lowStock).map((item) => ({
    name: item?.name ?? item?.productName ?? '—',
    stock: item?.stock ?? item?.availableStock,
    minimum: item?.minimum ?? item?.minStock,
    badge: Number(item?.stock ?? item?.availableStock) === 0 ? 'Habis' : 'Menipis',
  }))
  const salesRecap = overview?.salesRecap
  const salesValues = salesRecap && typeof salesRecap === 'object'
    ? Object.entries(salesRecap).filter(([, value]) => typeof value !== 'object')
    : []
  const cutoffHour = Number(overview?.cutoffHour)

  return (
    <>
      {loading && <p className="text-sm text-neutral-600" role="status">Memuat dashboard...</p>}
      <AdminNotice message={error} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl italic text-raspberry">Dashboard</h1>
          <p className="mt-1 text-sm text-neutral-600">{getTodayLabel()}</p>
        </div>
        <div className="flex items-center gap-3 rounded-full border border-leaf/50 bg-sage px-4 py-2 text-brand-green">
          <img src={cutoffIcon} alt="" className="h-5 w-5 shrink-0" />
          <div className="leading-tight">
            <p className="text-xs">Cut-off pesanan hari ini</p>
            <p className="text-sm font-bold">
              {Number.isFinite(cutoffHour) ? `${String(cutoffHour).padStart(2, '0')}.00` : '—'} WIB
            </p>
          </div>
        </div>
      </div>

      <section aria-label="Ringkasan toko" className="mt-6 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card, index) => (
          <article
            key={card.label}
            className={`relative isolate flex min-h-28 min-w-0 items-center gap-3 overflow-hidden rounded-2xl border p-3 shadow-sm sm:gap-4 sm:p-4 ${summaryCardStyles[index]}`}
          >
            <img
              src={flowerBackdrop}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 -z-10 h-full w-full object-cover opacity-20"
            />
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white sm:h-11 sm:w-11">
              <img src={summaryIcons[index] ?? totalOrdersIcon} alt="" className="h-5 w-5 object-contain" />
            </span>
            <div className="relative min-w-0">
              <p className="text-xs font-medium text-neutral-700">{card.label}</p>
              <p className="mt-1 truncate text-xl font-bold leading-none text-neutral-900 sm:text-2xl">{card.value}</p>
              <p className="mt-2 text-[11px] text-neutral-600">{card.note}</p>
            </div>
          </article>
        ))}
      </section>

      <div className="mt-4 grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)]">
        <section className="min-w-0 overflow-hidden rounded-2xl border border-moss bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold italic text-raspberry">Pesanan Terbaru</h2>
            <Link to="/admin/pesanan" className="shrink-0 text-xs font-semibold text-spring-green hover:underline">
              Lihat Semua <span aria-hidden="true">→</span>
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-moss">
            {recentOrders.map((order) => (
              <li key={order.id} className="grid min-w-0 grid-cols-[32px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-3 sm:grid-cols-[38px_minmax(0,1fr)_auto_auto_auto]">
                <span className="row-span-4 flex h-8 w-8 items-center justify-center rounded-xl bg-blush sm:row-span-1">
                  <img src={orderIcon} alt="" className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-neutral-900">{order.id} · {order.customer}</p>
                  <p className="mt-1 truncate text-xs text-neutral-600">{order.product} · {order.date}</p>
                </div>
                <p className="text-sm font-semibold text-neutral-700">{formatRupiah(order.totalAmount)}</p>
                <AdminStatusBadge status={order.status} />
                <Link
                  to={`/admin/pesanan/${order.resourceId || order.id}`}
                  className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold transition hover:brightness-95 ${
                    order.status === 'Menunggu Verifikasi'
                      ? 'bg-raspberry text-white'
                      : 'border border-spring-green text-brand-green'
                  }`}
                >
                  {order.status === 'Menunggu Verifikasi' ? 'Periksa' : 'Detail'}
                </Link>
              </li>
            ))}
            {!loading && recentOrders.length === 0 && (
              <li className="py-6 text-sm text-neutral-600">Belum ada pesanan terbaru.</li>
            )}
          </ul>
        </section>

        <section className="min-w-0 rounded-2xl border border-moss bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold italic text-raspberry">Produk Terlaris</h2>
              <p className="mt-1 text-xs text-neutral-600">Semua waktu</p>
            </div>
            <Link to="/admin/laporan" className="text-xs font-semibold text-spring-green hover:underline">
              Lihat Laporan →
            </Link>
          </div>
          <ol className="mt-2 divide-y divide-moss">
            {bestSellers.map((product, index) => (
              <li key={product.name} className="flex min-w-0 items-center gap-2 py-3 sm:gap-3">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                  index === 0 ? 'bg-raspberry text-white' : 'bg-blush text-raspberry'
                }`}>
                  {index + 1}
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blush sm:h-11 sm:w-11">
                  <img src={bestSellerIcon} alt="" className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate text-sm font-bold text-neutral-900">{product.name}</p>
                    <p className="shrink-0 text-[11px] font-semibold text-neutral-700 sm:text-xs">
                      {typeof product.revenue === 'number' ? formatRupiah(product.revenue) : product.revenue}
                    </p>
                  </div>
                  <p className="mt-1 text-[11px] text-neutral-600">
                    {typeof product.sold === 'number' ? `${product.sold} terjual` : product.sold}
                  </p>
                  <div className="mt-2 h-1.5 rounded-full bg-blush">
                    <div
                      className={`h-full rounded-full ${index === 0 ? 'bg-raspberry' : 'bg-spring-green'}`}
                      style={{
                        width: `${Math.min(100, (Number(product.sold) / maximumSold) * 100 || 0)}%`,
                      }}
                    />
                  </div>
                </div>
              </li>
            ))}
            {!loading && bestSellers.length === 0 && (
              <li className="py-6 text-sm text-neutral-600">Data produk terlaris belum tersedia.</li>
            )}
          </ol>
        </section>

        <section className="min-w-0 rounded-2xl border border-moss bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <img src={lowStockIcon} alt="" className="h-5 w-5 shrink-0" />
              <h2 className="font-display text-lg font-bold italic text-raspberry">Stok Menipis</h2>
            </div>
            <Link to="/admin/inventaris" className="shrink-0 text-xs font-semibold text-spring-green hover:underline">
              Lihat Inventaris →
            </Link>
          </div>
          <ul className="mt-3 grid min-w-0 gap-2 sm:grid-cols-2 2xl:grid-cols-3">
            {lowStockItems.map((item) => (
              <li key={item.name} className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-ivory px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-neutral-900">{item.name}</p>
                  <p className="mt-1 text-xs text-neutral-600">
                    Stok {displayValue(item.stock)} · min. {displayValue(item.minimum)}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-3 py-1.5 text-[10px] font-medium ${
                  item.badge === 'Habis' ? 'bg-blush text-raspberry' : 'bg-sage text-brand-green'
                }`}>
                  {item.badge}
                </span>
              </li>
            ))}
            {!loading && lowStockItems.length === 0 && (
              <li className="py-6 text-sm text-neutral-600">Tidak ada data stok menipis.</li>
            )}
          </ul>
        </section>

        <section className="min-w-0 rounded-2xl border border-moss bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold italic text-raspberry">Rekap Penjualan</h2>
              <p className="mt-1 text-xs text-neutral-600">Ringkasan dari backend</p>
            </div>
            <span className="rounded-full bg-sage px-3 py-1 text-xs font-semibold text-brand-green">Harian</span>
          </div>
          <dl className="mt-4 divide-y divide-moss">
            {salesValues.map(([label, value]) => (
              <AdminInfoRow key={label} label={label} value={displayValue(value)} />
            ))}
            {!loading && salesValues.length === 0 && (
              <p className="py-4 text-sm text-neutral-600">Data rekap belum tersedia.</p>
            )}
          </dl>
        </section>
      </div>
    </>
  )
}
