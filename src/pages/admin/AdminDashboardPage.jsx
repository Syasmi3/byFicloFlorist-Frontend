import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import flowerBackdrop from '../../assets/admin/ae9c3.png'
import totalOrdersIcon from '../../assets/admin/27a67.svg'
import pendingOrdersIcon from '../../assets/admin/63d05.svg'
import revenueIcon from '../../assets/admin/d4b3f.svg'
import productsIcon from '../../assets/admin/23c3e.svg'
import cutoffIcon from '../../assets/admin/156ff.svg'
import lowStockIcon from '../../assets/admin/45728.svg'
import {
  AdminCard,
  AdminNotice,
  AdminSectionTitle,
  AdminStatusBadge,
  ProductThumb,
} from '../../components/admin/AdminOrderUI'
import SalesChart, { compactRupiah } from '../../components/admin/SalesChart'
import { getAdminOverview, mapAdminOrder } from '../../services/adminOrderService'
import { resolveImage } from '../../services/productService'
import { formatRupiah } from '../../utils/format'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

const todayLabel = () =>
  new Intl.DateTimeFormat('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta',
  }).format(new Date())

const ymdParts = (ymd = '') => ({ y: ymd.slice(0, 4), m: MONTHS[Number(ymd.slice(5, 7)) - 1], d: Number(ymd.slice(8, 10)) })

/** "9 – 15 Nov 2026" atau "30 Nov – 6 Des 2026" */
function weekRange(from, to) {
  if (!from || !to) return ''
  const a = ymdParts(from)
  const b = ymdParts(to)
  return a.m === b.m ? `${a.d} – ${b.d} ${b.m} ${b.y}` : `${a.d} ${a.m} – ${b.d} ${b.m} ${b.y}`
}

/** Rp 49,32 jt (dibulatkan 2 desimal) untuk angka >= 1 juta. */
const revenueLabel = (n) => (Number(n) >= 1e6 ? `Rp ${compactRupiah(n)}` : formatRupiah(n ?? 0))

function SummaryCard({ icon, label, value, note, tone }) {
  return (
    <article className={`relative isolate flex min-h-[150px] min-w-0 items-center gap-3 overflow-hidden rounded-3xl border border-white/60 p-4 2xl:p-5 shadow-sm ${tone}`}>
      <img src={flowerBackdrop} alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25" />
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
        <img src={icon} alt="" className="h-7 w-7 object-contain" />
      </span>
      <div className="min-w-0">
        <p className="text-base leading-snug text-neutral-800">{label}</p>
        <p className="mt-1 whitespace-nowrap text-[28px] font-bold leading-tight text-neutral-900 2xl:text-4xl">{value}</p>
        <p className="mt-1 text-sm text-neutral-600">{note}</p>
      </div>
    </article>
  )
}

function SeeAll({ to, children = 'Lihat Semua' }) {
  return (
    <Link to={to} className="shrink-0 text-[15px] text-neutral-700 hover:text-raspberry">
      {children} <span aria-hidden="true">→</span>
    </Link>
  )
}

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [granularity, setGranularity] = useState('daily')

  useEffect(() => {
    let active = true
    getAdminOverview()
      .then((data) => active && setOverview(data))
      .catch((requestError) => active && setError(requestError.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const cards = overview?.cards ?? {}
  const recentOrders = (overview?.recentOrders ?? []).map(mapAdminOrder)
  const topProducts = overview?.topProducts ?? []
  const maxSold = Math.max(1, ...topProducts.map((p) => Number(p.sold) || 0))
  const lowStock = overview?.lowStock ?? []
  const weekly = overview?.salesRecap?.weekly
  const monthly = overview?.salesRecap?.monthly
  const series = granularity === 'daily' ? weekly?.series ?? [] : monthly?.series ?? []
  const cutoff = Number.isFinite(Number(overview?.cutoffHour)) ? `${String(overview.cutoffHour).padStart(2, '0')}.00 WIB` : '—'
  const today = ymdParts(overview?.today ?? '')
  const firstMonth = MONTHS[Number(monthly?.series?.[0]?.period?.slice(5, 7)) - 1]

  const summary = [
    { icon: totalOrdersIcon, label: 'Total Pesanan', value: cards.totalOrders ?? '—', note: 'semua pesanan masuk', tone: 'bg-[#EEF1E3]' },
    { icon: pendingOrdersIcon, label: 'Menunggu Verifikasi', value: cards.awaitingVerification ?? '—', note: 'perlu diperiksa sekarang', tone: 'bg-[#FBE7EC]' },
    { icon: revenueIcon, label: 'Total Pendapatan', value: overview ? revenueLabel(cards.totalRevenue) : '—', note: 'dari pesanan Selesai', tone: 'bg-[#FCEFD3]' },
    {
      icon: productsIcon, label: 'Total Produk', value: cards.totalProducts ?? '—',
      note: `${cards.lowStockProducts ?? 0} stok menipis, ${cards.outOfStockProducts ?? 0} habis`, tone: 'bg-[#ECE9F5]',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-end gap-x-10 gap-y-1">
          <div>
            <h1 className="font-display text-5xl italic leading-tight text-raspberry">Dashboard</h1>
            <span aria-hidden="true" className="mt-1 block w-48 border-b-2 border-dotted border-brand-green/70" />
          </div>
          <p className="pb-4 text-lg text-neutral-600">{todayLabel()}</p>
        </div>
        <div className="flex items-center gap-3 rounded-full border border-[#F2DFA6] bg-[#FCEFD3] py-2 pl-4 pr-2 text-[#8A5A0B]">
          <img src={cutoffIcon} alt="" className="h-6 w-6 shrink-0" />
          <div className="leading-tight">
            <p className="text-[15px]">Cut-off pesanan hari ini</p>
            <p className="text-lg font-bold">{cutoff}</p>
          </div>
          <Link to="/admin/pengaturan" className="ml-4 rounded-full bg-white px-8 py-2.5 text-[15px] font-medium text-[#8A5A0B] shadow-sm hover:bg-[#FFF9EA]">
            Atur
          </Link>
        </div>
      </div>

      {loading && <p className="text-sm text-neutral-600" role="status">Memuat dashboard...</p>}
      <AdminNotice message={error} />

      <section aria-label="Ringkasan toko" className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.map((card) => <SummaryCard key={card.label} {...card} />)}
      </section>

      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,1fr)]">
        <AdminCard>
          <div className="flex items-center justify-between gap-3">
            <AdminSectionTitle className="text-2xl">Pesanan Terbaru</AdminSectionTitle>
            <SeeAll to="/admin/pesanan" />
          </div>
          <ul className="mt-4 divide-y divide-[#F3E2E6]">
            {recentOrders.map((order) => {
              const waiting = order.statusCode === 'awaiting_verification'
              return (
                <li key={order.resourceId} className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-3 py-3">
                  <ProductThumb src={order.productImage} size="sm" />
                  <div className="min-w-[180px] flex-1">
                    <p className="text-base font-semibold text-neutral-900">{order.number} · {order.customer}</p>
                    <p className="text-[15px] text-neutral-600">{order.product} · {order.date}</p>
                  </div>
                  <div className="ml-auto flex items-center gap-4">
                    <p className="whitespace-nowrap text-[17px] font-semibold text-neutral-800">{formatRupiah(order.totalAmount)}</p>
                    <div className="flex items-center">
                      <AdminStatusBadge status={order.status} size="sm" className={waiting ? 'rounded-r-none py-2.5 pr-4' : 'mr-3 py-2.5'} />
                      <Link
                        to={`/admin/pesanan/${order.resourceId}`}
                        className={`whitespace-nowrap rounded-full px-6 py-2 text-[15px] font-medium transition ${
                          waiting
                            ? '-ml-2 bg-raspberry text-white hover:brightness-95'
                            : 'border-2 border-spring-green text-brand-green hover:bg-sage'
                        }`}
                      >
                        {waiting ? 'Periksa' : 'Detail'}
                      </Link>
                    </div>
                  </div>
                </li>
              )
            })}
            {!loading && recentOrders.length === 0 && <li className="py-6 text-sm text-neutral-600">Belum ada pesanan.</li>}
          </ul>
        </AdminCard>

        <AdminCard>
          <div className="flex items-start justify-between gap-3">
            <div>
              <AdminSectionTitle className="text-2xl">Produk Terlaris</AdminSectionTitle>
              <p className="mt-1 text-[15px] text-neutral-600">Semua waktu</p>
            </div>
            <SeeAll to="/admin/laporan">Lihat Laporan</SeeAll>
          </div>
          <ol className="mt-3 divide-y divide-[#F3E2E6]">
            {topProducts.map((product, index) => (
              <li key={product.name} className="flex min-w-0 items-center gap-4 py-4">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold ${index === 0 ? 'bg-raspberry text-white' : 'bg-blush text-raspberry'}`}>
                  {index + 1}
                </span>
                <ProductThumb src={resolveImage(product.image)} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[17px] font-semibold text-neutral-900">{product.name}</p>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm text-neutral-600">{product.sold} terjual</p>
                    <p className="text-[15px] font-semibold text-neutral-800">{formatRupiah(product.revenue)}</p>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-blush">
                    <div
                      className={`h-full rounded-full ${index === 0 ? 'bg-raspberry' : 'bg-spring-green'}`}
                      style={{ width: `${Math.min(100, ((Number(product.sold) || 0) / maxSold) * 100)}%` }}
                    />
                  </div>
                </div>
              </li>
            ))}
            {!loading && topProducts.length === 0 && (
              <li className="py-6 text-sm text-neutral-600">Belum ada pesanan Selesai.</li>
            )}
          </ol>
        </AdminCard>

        <AdminCard>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <AdminSectionTitle className="text-2xl">Rekap Penjualan</AdminSectionTitle>
              <p className="mt-1 text-[15px] text-neutral-600">
                {granularity === 'daily'
                  ? `Minggu ini · ${weekRange(weekly?.from, weekly?.to)}`
                  : `${firstMonth ?? ''} – ${today.d} ${today.m} ${today.y} · per bulan`}
              </p>
            </div>
            <div role="tablist" aria-label="Periode rekap" className="flex rounded-full bg-[#FBEFF2] p-1">
              {[
                ['daily', 'Harian'],
                ['monthly', 'Bulanan'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={granularity === key}
                  onClick={() => setGranularity(key)}
                  className={`rounded-full px-6 py-2 text-[15px] font-medium transition ${
                    granularity === key ? 'bg-spring-green text-white' : 'text-neutral-700 hover:text-brand-green'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2">
            <SalesChart series={series} monthly={granularity === 'monthly'} />
          </div>
        </AdminCard>

        <AdminCard>
          <div className="flex items-center justify-between gap-3 border-b border-[#F3E2E6] pb-4">
            <div className="flex items-center gap-3">
              <img src={lowStockIcon} alt="" className="h-7 w-7" />
              <AdminSectionTitle className="text-2xl">Stok Menipis</AdminSectionTitle>
            </div>
            <SeeAll to="/admin/produk" />
          </div>
          <ul className="divide-y divide-[#F3E2E6]">
            {lowStock.map((item) => (
              <li key={`${item.type}-${item.id}`} className="flex min-w-0 items-center gap-4 py-4">
                <ProductThumb src={resolveImage(item.image)} size="md" />
                <div className="min-w-0 flex-1">
                  <Link
                    to={item.type === 'inventory' ? '/admin/inventaris' : '/admin/produk'}
                    className="block truncate text-[17px] font-semibold text-neutral-900 hover:text-raspberry"
                  >
                    {item.name}
                  </Link>
                  <p className="text-[15px] text-neutral-600">Stok {item.stock} · min. {item.minStock}</p>
                </div>
                <AdminStatusBadge status={item.status === 'out' ? 'Habis' : 'Menipis'} />
              </li>
            ))}
            {!loading && lowStock.length === 0 && <li className="py-6 text-sm text-neutral-600">Semua stok aman.</li>}
          </ul>
        </AdminCard>
      </div>
    </div>
  )
}
