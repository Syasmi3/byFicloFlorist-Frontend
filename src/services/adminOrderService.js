import api, { toApiError } from './api'
import { resolveImage } from './productService'

const unwrap = (response) => response.data?.data ?? response.data

const request = async (operation) => {
  try {
    return unwrap(await operation())
  } catch (error) {
    throw toApiError(error)
  }
}

/* ------------------------------------------------------------------ status */

// Kode status di backend -> label di Figma.
export const ORDER_STATUS = {
  pending_payment: 'Menunggu Pembayaran',
  awaiting_verification: 'Menunggu Verifikasi',
  processing: 'Diproses',
  shipped: 'Dikirim',
  completed: 'Selesai',
  rejected: 'Ditolak',
  expired: 'Kedaluwarsa',
  cancelled: 'Dibatalkan',
}

// Urutan tab di halaman Pesanan (sesuai Figma).
export const ORDER_TABS = [
  { code: '', label: 'Semua', countKey: 'all' },
  { code: 'pending_payment', label: 'Menunggu Pembayaran', countKey: 'pending_payment' },
  { code: 'awaiting_verification', label: 'Menunggu Verifikasi', countKey: 'awaiting_verification' },
  { code: 'processing', label: 'Diproses', countKey: 'processing' },
  { code: 'shipped', label: 'Dikirim', countKey: 'shipped' },
  { code: 'completed', label: 'Selesai', countKey: 'completed' },
  { code: 'rejected', label: 'Ditolak', countKey: 'rejected' },
  { code: 'expired', label: 'Kedaluwarsa', countKey: 'expired' },
]

export const statusLabel = (code) => ORDER_STATUS[code] ?? code ?? '—'

/* ----------------------------------------------------------------- tanggal */

const WIB = 'Asia/Jakarta'
const fmt = (value, options) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('id-ID', { timeZone: WIB, ...options }).format(date)
}

/** "10:24" */
export const formatTime = (value) =>
  fmt(value, { hour: '2-digit', minute: '2-digit', hour12: false }).replace('.', ':')
/** "15 Nov" */
export const formatShortDate = (value) => fmt(value, { day: 'numeric', month: 'short' })
/** "15 Nov 2026" */
export const formatDate = (value) => fmt(value, { day: 'numeric', month: 'short', year: 'numeric' })
/** "15 Nov 2026, 10:24" */
export const formatDateTime = (value) => (value ? `${formatDate(value)}, ${formatTime(value)}` : '')
/** "15 Nov, 10:24" */
export const formatShortDateTime = (value) => (value ? `${formatShortDate(value)}, ${formatTime(value)}` : '')

/** "2 menit lalu", "1 jam lalu", "Kemarin, 08:50" */
export function formatTimeAgo(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const minutes = Math.round((Date.now() - date.getTime()) / 60000)
  if (minutes < 1) return 'Baru saja'
  if (minutes < 60) return `${minutes} menit lalu`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} jam lalu`
  if (hours < 48) return `Kemarin, ${formatTime(value)}`
  return formatShortDateTime(value)
}

/** "2 MB", "540 KB" */
export function formatFileSize(bytes) {
  const n = Number(bytes)
  if (!Number.isFinite(n) || n <= 0) return ''
  if (n >= 1024 * 1024) return `${String(Math.round((n / (1024 * 1024)) * 10) / 10).replace('.', ',')} MB`
  return `${Math.max(1, Math.round(n / 1024))} KB`
}

/* ---------------------------------------------------------------- pemetaan */

/**
 * Bentuk pesanan dari backend (toOrder / toOrderCard di BE) -> bentuk yang dipakai halaman admin.
 * Dibuat eksplisit supaya angka (ongkir, kode unik, total) sama persis dengan yang dilihat pelanggan.
 */
export function mapAdminOrder(o = {}) {
  const summary = o.summary ?? {}
  const shipping = summary.shipping ?? {}
  const recipient = o.recipient ?? {}
  const items = Array.isArray(o.items) ? o.items : []
  const first = o.firstItem ?? items.find((item) => item.type !== 'addon') ?? null

  return {
    raw: o,
    resourceId: o.id,
    id: o.orderNumber ?? o.id,
    number: o.orderNumber ?? '',
    statusCode: o.status,
    status: o.statusLabel ?? statusLabel(o.status),
    createdAt: o.createdAt,
    date: formatShortDateTime(o.createdAt),
    customer: o.customer?.name || recipient.name || o.recipientName || '—',
    customerEmail: o.customer?.email ?? '',
    phone: recipient.phone || o.customer?.phone || '—',
    area: recipient.districtCity || recipient.fullAddress || '—',
    fullAddress: recipient.fullAddress || '',
    note: o.note || '',
    cardMessage: o.cardMessage || '',
    courierNote: o.courierNote || '',
    product: first?.name ?? '—',
    productImage: resolveImage(first?.image),
    itemCount: o.itemCount ?? 0,
    items: items.map((item) => ({
      type: item.type,
      name: item.name,
      variant: [item.variantLabel, item.color].filter(Boolean).join(' · '),
      quantity: item.qty,
      unitPrice: item.price,
      subtotal: item.subtotal ?? item.price * item.qty,
      image: resolveImage(item.image),
    })),
    subtotal: summary.subtotal,
    addOnsTotal: summary.addOnsTotal ?? 0,
    arrangementFee: summary.assemblyFee ?? 0,
    shipping: shipping.fee ?? 0,
    shippingZone: [shipping.zoneName, shipping.area].filter(Boolean).join(' · '),
    deliveryMethod: o.delivery?.method ?? 'delivery',
    uniqueCode: summary.uniqueCode ?? 0,
    totalAmount: summary.total ?? o.total,
    payment: o.payment ?? null,
    paymentDeadline: o.paymentDeadline ?? null,
    paymentInstructions: o.paymentInstructions ?? null,
    paidAt: o.paidAt ?? null,
    shippedAt: o.shippedAt ?? null,
    completedAt: o.completedAt ?? null,
    receiptAvailable: Boolean(o.receiptAvailable),
    cutoffHour: o.cutoffHour,
    rejectReasons: o.rejectReasons ?? [],
    timeline: (o.timeline ?? []).map((entry) => ({
      status: entry.status,
      statusLabel: entry.statusLabel ?? statusLabel(entry.status),
      note: entry.note || '',
      actor: entry.actor || '',
      at: entry.at,
    })),
  }
}

/* --------------------------------------------------------------------- API */

export function getAdminOverview() {
  return request(() => api.get('/admin/overview'))
}

export function getAdminSettings() {
  return request(() => api.get('/admin/settings'))
}

/** params: { status (kode backend), q, from, to, page, limit } */
export async function getAdminOrders(params = {}) {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  )
  const data = await request(() => api.get('/admin/orders', { params: clean }))
  return {
    ...data,
    items: Array.isArray(data?.items) ? data.items.map(mapAdminOrder) : [],
    counts: data?.counts ?? {},
    cards: data?.cards ?? {},
  }
}

export async function getAdminOrder(id) {
  return mapAdminOrder(await request(() => api.get(`/admin/orders/${encodeURIComponent(id)}`)))
}

export async function verifyAdminOrder(id) {
  return mapAdminOrder(await request(() => api.post(`/admin/orders/${encodeURIComponent(id)}/verify`)))
}

export async function rejectAdminOrder(id, { reasonCode, note }) {
  return mapAdminOrder(
    await request(() => api.post(`/admin/orders/${encodeURIComponent(id)}/reject`, { reasonCode, note }))
  )
}

export async function shipAdminOrder(id, courierNote = '') {
  return mapAdminOrder(
    await request(() => api.post(`/admin/orders/${encodeURIComponent(id)}/ship`, { courierNote }))
  )
}

export async function completeAdminOrder(id) {
  return mapAdminOrder(await request(() => api.post(`/admin/orders/${encodeURIComponent(id)}/complete`)))
}

export async function getOrderPaymentProof(id) {
  try {
    const response = await api.get(`/orders/${encodeURIComponent(id)}/payment-proof`, { responseType: 'blob' })
    return response.data
  } catch (error) {
    throw toApiError(error)
  }
}

/* ------------------------------------------------------------- notifikasi */

export function getNotifications() {
  return request(() => api.get('/notifications'))
}

export function markNotificationRead(id) {
  return request(() => api.post(`/notifications/${encodeURIComponent(id)}/read`))
}

export function markAllNotificationsRead() {
  return request(() => api.post('/notifications/read-all'))
}
