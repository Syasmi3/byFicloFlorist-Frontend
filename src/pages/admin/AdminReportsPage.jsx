import { useEffect, useState } from 'react'
import flowerBackdrop from '../../assets/admin/ae9c3.png'
import revenueIcon from '../../assets/admin/d4b3f.svg'
import { AdminCard, AdminNotice, AdminSectionTitle, ProductThumb } from '../../components/admin/AdminOrderUI'
import { compactRupiah, SalesBarChart } from '../../components/admin/SalesChart'
import { adminReportService } from '../../services/adminCatalogService'
import { resolveImage } from '../../services/productService'
import { formatRupiah } from '../../utils/format'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const ymd = (s = '') => ({ y: s.slice(0, 4), m: MONTHS[Number(s.slice(5, 7)) - 1], d: Number(s.slice(8, 10)) })
const todayWib = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })
const money = (n) => (Number(n) >= 1e6 ? `Rp ${compactRupiah(n)}` : Number(n) >= 1e4 ? `Rp ${compactRupiah(n)}` : formatRupiah(n ?? 0))

function rangeLabel(report, monthly) {
  if (!report?.from) return ''
  const a = ymd(report.from)
  const b = ymd(report.to)
  if (monthly) return `${a.m} ${a.y === b.y ? '' : `${a.y} `}– ${b.m} ${b.y} · per bulan`
  return `Minggu ini · ${a.m === b.m ? `${a.d} – ${b.d} ${b.m} ${b.y}` : `${a.d} ${a.m} – ${b.d} ${b.m} ${b.y}`}`
}

function Icon({ path }) {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {path}
    </svg>
  )
}

function ReportCard({ icon, iconClass, label, value, note, tone }) {
  return (
    <article className={`relative isolate flex min-h-[150px] items-center gap-4 overflow-hidden rounded-3xl border border-white/60 p-5 shadow-sm ${tone}`}>
      <img src={flowerBackdrop} alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25" />
      <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white shadow-sm ${iconClass}`}>{icon}</span>
      <div className="min-w-0">
        <p className="text-base text-neutral-800">{label}</p>
        <p className="mt-1 whitespace-nowrap text-[28px] font-bold leading-tight text-neutral-900 2xl:text-4xl">{value}</p>
        <p className="mt-1 text-sm text-neutral-600">{note}</p>
      </div>
    </article>
  )
}

function PeriodToggle({ value, onChange, dark = false }) {
  return (
    <div role="tablist" aria-label="Periode laporan" className={`flex rounded-full p-1 ${dark ? 'border border-[#F3E2E6] bg-white' : 'bg-[#FBEFF2]'}`}>
      {[
        ['daily', 'Harian'],
        ['monthly', 'Bulanan'],
      ].map(([key, label]) => (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={value === key}
          onClick={() => onChange(key)}
          className={`rounded-full font-medium transition ${dark ? 'px-9 py-3 text-lg' : 'px-6 py-2 text-[15px]'} ${
            value === key ? (dark ? 'bg-[#3F4A2B] text-white' : 'bg-spring-green text-white') : 'text-neutral-700 hover:text-brand-green'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export default function AdminReportsPage() {
  const [granularity, setGranularity] = useState('daily')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const monthly = granularity === 'monthly'

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    adminReportService
      .sales({ granularity })
      .then((data) => active && setReport(data))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [granularity])

  const cards = report?.cards ?? {}
  const series = report?.series ?? []
  const today = todayWib()
  const rows = series.filter((s) => (monthly ? s.period <= today.slice(0, 7) : s.period <= today)).slice().reverse()
  const tops = report?.topProducts ?? []
  const maxSold = Math.max(1, ...tops.map((t) => Number(t.sold) || 0))
  const periodNote = monthly ? '6 bulan terakhir' : 'minggu ini'

  return (
    <div className="space-y-6 pb-16">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl italic leading-tight text-raspberry">Laporan</h1>
          <span aria-hidden="true" className="mt-1 block w-48 border-b-2 border-dotted border-brand-green/70" />
        </div>
        <PeriodToggle value={granularity} onChange={setGranularity} dark />
      </header>

      <AdminNotice message={error} />
      {loading && !report && <p className="text-sm text-neutral-600" role="status">Memuat laporan...</p>}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ReportCard
          tone="bg-[#EEF1E3]"
          icon={<img src={revenueIcon} alt="" className="h-7 w-7" />}
          label="Total Pendapatan"
          value={money(cards.totalRevenue)}
          note={`dari pesanan Selesai · ${periodNote}`}
        />
        <ReportCard
          tone="bg-[#FBE7EC]"
          iconClass="text-raspberry"
          icon={<Icon path={<><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>} />}
          label="Pesanan Selesai"
          value={cards.completedOrders ?? 0}
          note={`pesanan ${periodNote}`}
        />
        <ReportCard
          tone="bg-[#FCEFD3]"
          iconClass="text-[#B07A12]"
          icon={<Icon path={<path d="M4 20h16M7 20v-6M12 20V8M17 20v-9" />} />}
          label="Rata-rata Pesanan"
          value={money(cards.averageOrder)}
          note="per pesanan selesai"
        />
        <ReportCard
          tone="bg-[#ECE9F5]"
          iconClass="text-[#6A5BA8]"
          icon={<Icon path={<><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6M15 9l-6 6" /></>} />}
          label="Ditolak / Kedaluwarsa"
          value={cards.rejectedOrExpired ?? 0}
          note="stok dikembalikan"
        />
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(400px,1fr)]">
        <div className="min-w-0 space-y-6">
          <AdminCard>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <AdminSectionTitle className="text-2xl">Rekap Penjualan</AdminSectionTitle>
                <p className="mt-1 text-[15px] text-neutral-600">{rangeLabel(report, monthly)}</p>
              </div>
              <PeriodToggle value={granularity} onChange={setGranularity} />
            </div>
            <div className="mt-4">
              <SalesBarChart series={series} monthly={monthly} />
            </div>
          </AdminCard>

          <AdminCard>
            <AdminSectionTitle className="text-2xl">{monthly ? 'Rekap Bulanan' : 'Rekap Harian'}</AdminSectionTitle>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left">
                <thead>
                  <tr className="bg-[#FBE7EC] text-sm font-bold uppercase tracking-wide text-[#A1324F]">
                    <th className="rounded-l-2xl px-5 py-3">{monthly ? 'Bulan' : 'Tanggal'}</th>
                    <th className="px-5 py-3">Pesanan</th>
                    <th className="px-5 py-3">Pendapatan</th>
                    <th className="rounded-r-2xl px-5 py-3">Produk Terlaris</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3E2E6] text-lg">
                  {rows.map((r) => {
                    const d = ymd(r.period)
                    return (
                      <tr key={r.period}>
                        <td className="px-5 py-4 text-neutral-800">{monthly ? `${d.m} ${d.y}` : `${d.d} ${d.m} ${d.y}`}</td>
                        <td className="px-5 py-4 font-semibold text-neutral-800">{r.orders}</td>
                        <td className="px-5 py-4 font-bold text-neutral-900">{formatRupiah(r.revenue)}</td>
                        <td className="px-5 py-4 text-neutral-800">{r.topProduct ?? '—'}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {!loading && rows.length === 0 && <p className="py-6 text-center text-neutral-500">Belum ada data.</p>}
            </div>
          </AdminCard>
        </div>

        <AdminCard>
          <AdminSectionTitle className="text-2xl">Produk Terlaris</AdminSectionTitle>
          <p className="mt-1 text-[15px] text-neutral-600">{monthly ? '6 bulan terakhir' : 'Minggu ini'} · dari pesanan Selesai</p>
          <ol className="mt-4 divide-y divide-[#F3E2E6]">
            {tops.map((p, i) => (
              <li key={p.name} className="flex items-center gap-4 py-5">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold ${i === 0 ? 'bg-raspberry text-white' : 'bg-blush text-raspberry'}`}>{i + 1}</span>
                <ProductThumb src={resolveImage(p.image)} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-lg font-semibold text-neutral-900">{p.name}</p>
                    {i === 0 && <span className="shrink-0 rounded-full bg-blush px-4 py-1 text-sm font-semibold text-raspberry">Terlaris</span>}
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[15px] text-neutral-600">{p.sold} terjual</p>
                    <p className="text-lg font-bold text-neutral-800">{formatRupiah(p.revenue)}</p>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-blush">
                    <div className={`h-full rounded-full ${i === 0 ? 'bg-raspberry' : 'bg-spring-green'}`} style={{ width: `${((Number(p.sold) || 0) / maxSold) * 100}%` }} />
                  </div>
                </div>
              </li>
            ))}
            {!loading && tops.length === 0 && <li className="py-6 text-neutral-500">Belum ada pesanan Selesai pada periode ini.</li>}
          </ol>
          <p className="mt-4 text-sm text-neutral-500">Angka dihitung dari pesanan berstatus Selesai.</p>
        </AdminCard>
      </div>
    </div>
  )
}
