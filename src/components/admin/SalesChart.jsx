import { useMemo, useState } from 'react'
import { formatRupiah } from '../../utils/format'

const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

/** "2026-11-09" -> "Sen", "2026-11" -> "Nov" */
export function periodLabel(period = '') {
  if (/^\d{4}-\d{2}$/.test(period)) return MONTHS[Number(period.slice(5, 7)) - 1] ?? period
  const d = new Date(`${period}T00:00:00Z`)
  return Number.isNaN(d.getTime()) ? period : DAYS[d.getUTCDay()]
}

/** 1500000 -> "1,5 jt", 500000 -> "500 rb" */
export function compactRupiah(value) {
  const n = Number(value) || 0
  const trim = (x) => String(Math.round(x * 100) / 100).replace('.', ',')
  if (n >= 1e9) return `${trim(n / 1e9)} M`
  if (n >= 1e6) return `${trim(n / 1e6)} jt`
  if (n >= 1e3) return `${trim(n / 1e3)} rb`
  return String(n)
}

// Puncak sumbu Y yang "bulat", dibagi 3 garis seperti di Figma (0, 500 rb, 1 jt, 1,5 jt).
export function niceTop(max) {
  if (max <= 0) return 1500000
  const raw = max / 3
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw)
  return step * 3
}

const W = 1000
const H = 330
const PAD = { left: 80, right: 40, top: 40, bottom: 46 }

/**
 * Grafik garis halus + area hijau. series: [{ period, revenue, orders }]
 * Titik tertinggi (atau yang disorot) berwarna pink dengan label nominal.
 */
export default function SalesChart({ series = [], monthly = false }) {
  const [hover, setHover] = useState(null)

  const chart = useMemo(() => {
    const values = series.map((s) => Number(s.revenue) || 0)
    const top = niceTop(Math.max(0, ...values))
    const innerW = W - PAD.left - PAD.right
    const innerH = H - PAD.top - PAD.bottom
    const inset = series.length > 1 ? innerW * 0.035 : innerW / 2
    const stepX = series.length > 1 ? (innerW - inset * 2) / (series.length - 1) : 0
    const points = values.map((v, i) => ({
      x: PAD.left + inset + i * stepX,
      y: PAD.top + innerH - (v / top) * innerH,
      value: v,
      label: periodLabel(series[i].period),
      orders: series[i].orders ?? 0,
    }))
    let line = ''
    points.forEach((p, i) => {
      if (i === 0) line = `M${p.x},${p.y}`
      else {
        const prev = points[i - 1]
        const mid = (p.x - prev.x) / 2
        line += ` C${prev.x + mid},${prev.y} ${p.x - mid},${p.y} ${p.x},${p.y}`
      }
    })
    const base = PAD.top + innerH
    const area = points.length ? `${line} L${points.at(-1).x},${base} L${points[0].x},${base} Z` : ''
    const ticks = [0, 1, 2, 3].map((i) => ({ value: (top / 3) * i, y: base - (innerH / 3) * i }))
    const peak = values.length ? values.indexOf(Math.max(...values)) : -1
    return { points, line, area, ticks, base, peak, empty: values.every((v) => v === 0) }
  }, [series])

  const activeIndex = hover ?? (chart.empty ? -1 : chart.peak)
  const active = chart.points[activeIndex]
  const tooltip = active ? `${monthly ? `${active.label} · ` : ''}${formatRupiah(active.value)}` : ''
  const tipW = Math.max(150, tooltip.length * 11 + 36)
  const tipX = active ? Math.min(W - PAD.right - tipW + 30, Math.max(PAD.left, active.x - tipW - 14)) : 0

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Grafik rekap penjualan">
        <defs>
          <linearGradient id="sales-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#7C884C" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#7C884C" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {chart.ticks.map((t) => (
          <g key={t.y}>
            <line x1={PAD.left - 6} x2={W - PAD.right + 10} y1={t.y} y2={t.y} stroke="#F3E2E6" strokeWidth="2" />
            <text x={10} y={t.y + 6} fontSize="24" fill="#8A8580">{compactRupiah(t.value)}</text>
          </g>
        ))}
        {chart.area && <path d={chart.area} fill="url(#sales-area)" />}
        {chart.line && <path d={chart.line} fill="none" stroke="#7C884C" strokeWidth="4" strokeLinecap="round" />}
        {chart.points.map((p, i) => (
          <g key={`${p.label}-${i}`}>
            <circle
              cx={p.x}
              cy={p.y}
              r={i === activeIndex ? 10 : 6}
              fill={i === activeIndex ? '#EC94B0' : '#7C884C'}
              stroke="#fff"
              strokeWidth={i === activeIndex ? 3 : 2}
            />
            <text x={p.x} y={H - 10} fontSize="24" fill="#6B6762" textAnchor="middle">{p.label}</text>
            <rect
              x={p.x - 40}
              y={PAD.top - 20}
              width="80"
              height={chart.base - PAD.top + 20}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <title>{`${p.label}: ${formatRupiah(p.value)} (${p.orders} pesanan)`}</title>
            </rect>
          </g>
        ))}
        {active && (
          <g pointerEvents="none">
            <rect x={tipX} y={Math.max(4, active.y - 22)} width={tipW} height="44" rx="22" fill="#fff" stroke="#F3E2E6" strokeWidth="2" />
            <text x={tipX + tipW / 2} y={Math.max(4, active.y - 22) + 29} fontSize="24" fontWeight="700" fill="#2B2B2B" textAnchor="middle">
              {tooltip}
            </text>
          </g>
        )}
      </svg>
      {chart.empty && (
        <p className="pointer-events-none absolute inset-x-0 top-1/3 text-center text-sm text-neutral-500">
          Belum ada pesanan Selesai pada periode ini.
        </p>
      )}
    </div>
  )
}

/** Grafik batang (halaman Laporan): batang tertinggi berwarna pink dengan label nominal di atasnya. */
export function SalesBarChart({ series = [], monthly = false }) {
  const [hover, setHover] = useState(null)
  const values = series.map((s) => Number(s.revenue) || 0)
  const top = niceTop(Math.max(0, ...values))
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom - 20
  const base = H - PAD.bottom
  const slot = series.length ? innerW / series.length : innerW
  const barW = Math.min(90, slot * 0.52)
  const peak = values.every((v) => v === 0) ? -1 : values.indexOf(Math.max(...values))
  const active = hover ?? peak
  const ticks = [0, 1, 2, 3].map((i) => ({ value: (top / 3) * i, y: base - (innerH / 3) * i }))

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Grafik batang penjualan">
        {ticks.map((t) => (
          <g key={t.y}>
            <line x1={PAD.left - 6} x2={W - PAD.right + 10} y1={t.y} y2={t.y} stroke="#F3E2E6" strokeWidth="2" />
            <text x={10} y={t.y + 7} fontSize="22" fill="#8A8580">{compactRupiah(t.value)}</text>
          </g>
        ))}
        {series.map((s, i) => {
          const h = (values[i] / top) * innerH
          const x = PAD.left + slot * i + (slot - barW) / 2
          return (
            <g key={s.period} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={PAD.left + slot * i} y={PAD.top} width={slot} height={base - PAD.top} fill="transparent" />
              {h > 0 && <rect x={x} y={base - h} width={barW} height={h} rx="10" fill={i === active ? '#E8A2B6' : '#7C884C'} />}
              <text x={x + barW / 2} y={H - 10} fontSize="22" fill="#6B6762" textAnchor="middle">{periodLabel(s.period)}</text>
              <title>{`${periodLabel(s.period)}: ${formatRupiah(values[i])} (${s.orders ?? 0} pesanan)`}</title>
            </g>
          )
        })}
        {active >= 0 && (() => {
          const label = `${monthly ? `${periodLabel(series[active].period)} · ` : ''}${formatRupiah(values[active])}`
          const w = label.length * 12 + 40
          const cx = PAD.left + slot * active + slot / 2
          const y = Math.max(2, base - (values[active] / top) * innerH - 58)
          const x = Math.min(W - w - 4, Math.max(4, cx - w / 2))
          return (
            <g pointerEvents="none">
              <rect x={x} y={y} width={w} height="44" rx="22" fill="#fff" stroke="#F3E2E6" strokeWidth="2" />
              <text x={x + w / 2} y={y + 29} fontSize="21" fontWeight="700" fill="#4A4A4A" textAnchor="middle">{label}</text>
            </g>
          )
        })()}
      </svg>
      {peak < 0 && (
        <p className="pointer-events-none absolute inset-x-0 top-1/3 text-center text-sm text-neutral-500">Belum ada pesanan Selesai pada periode ini.</p>
      )}
    </div>
  )
}
