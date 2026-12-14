import api, { toApiError } from './api'

const unwrap = (response) => response.data?.data ?? response.data

const request = async (operation) => {
  try {
    return unwrap(await operation())
  } catch (error) {
    throw toApiError(error)
  }
}

const text = (value, fallback = '') =>
  typeof value === 'string' ? value : fallback

const number = (...values) => {
  const value = values.find(
    (candidate) =>
      candidate !== null &&
      candidate !== undefined &&
      candidate !== '' &&
      Number.isFinite(Number(candidate))
  )
  return value === undefined ? undefined : Number(value)
}

const statusLabels = {
  'waiting-payment': 'Menunggu Pembayaran',
  'pending-payment': 'Menunggu Pembayaran',
  'pending-verification': 'Menunggu Verifikasi',
  'awaiting-verification': 'Menunggu Verifikasi',
  verified: 'Diproses',
  'payment-verified': 'Diproses',
  processing: 'Diproses',
  'in-progress': 'Diproses',
  shipped: 'Dikirim',
  'in-transit': 'Dikirim',
  completed: 'Selesai',
  delivered: 'Selesai',
  rejected: 'Ditolak',
  expired: 'Kedaluwarsa',
  cancelled: 'Dibatalkan',
  canceled: 'Dibatalkan',
}

function statusKey(value) {
  return typeof value === 'string'
    ? value.trim().toLowerCase().replace(/_/g, '-')
    : value
}

function displayStatus(value) {
  const key = statusKey(value)
  return statusLabels[key] ?? value ?? 'Status tidak diketahui'
}

function mapStatusCounts(counts) {
  if (!counts || typeof counts !== 'object' || Array.isArray(counts)) return counts ?? {}

  return Object.entries(counts).reduce((mapped, [status, count]) => {
    const key = displayStatus(status)
    const amount = number(count) ?? 0
    mapped[key] = (mapped[key] ?? 0) + amount
    return mapped
  }, {})
}

function displayDate(value) {
  if (!value) return ''
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return text(value)
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(parsed)
}

export function mapAdminOrder(order = {}) {
  const customer = order.customer ?? order.user ?? {}
  const summary = order.summary ?? {}
  const totals = order.totals ?? order.pricing ?? summary
  const shipping = order.shipping ?? {}
  const payment = order.payment ?? {}
  const items = Array.isArray(order.items) ? order.items : []
  const shippingZone = shipping.zone ?? order.shippingZone ?? order.zone ?? {}
  const history = order.history ?? order.statusHistory ?? []
  const resourceId = order.id ?? order.uuid ?? order.orderId
  const id = order.orderNumber ?? order.number ?? order.code ?? resourceId
  const address =
    order.address ??
    shipping.address ??
    order.deliveryAddress ??
    shipping.deliveryAddress
  const addressText =
    typeof address === 'string'
      ? address
      : address?.fullAddress ??
        address?.address ??
        [
          address?.landmark,
          address?.districtCity,
          address?.postalCode,
        ].filter((part) => typeof part === 'string' && part.trim()).join(', ')

  return {
    ...order,
    resourceId: text(resourceId),
    id: text(id),
    status: displayStatus(order.status),
    paymentStatus: statusKey(order.paymentStatus),
    customer: text(customer.name ?? order.customerName ?? order.recipientName, '—'),
    phone: text(customer.phone ?? order.customerPhone ?? order.recipientPhone, '—'),
    address: text(addressText, '—'),
    customerNote: text(order.customerNote ?? order.note),
    date: displayDate(order.createdAt ?? order.orderedAt ?? order.date),
    createdAt: text(order.createdAt ?? order.orderedAt ?? order.date),
    product: text(
      items[0]?.productName ?? items[0]?.name ?? items[0]?.product?.name,
      '—'
    ),
    items: items.map((item) => ({
      ...item,
      name: text(item.productName ?? item.name ?? item.product?.name, '—'),
      variant: text(item.variantName ?? item.variant ?? item.color),
      quantity: number(item.quantity, item.qty),
      unitPrice: number(item.unitPrice, item.price),
      subtotal: number(item.subtotal, item.lineTotal),
    })),
    subtotal: number(
      order.subtotal,
      summary.subtotal,
      totals.subtotal,
      order.itemsSubtotal
    ),
    shipping: number(
      order.shippingFee,
      typeof order.shipping === 'number' ? order.shipping : undefined,
      shipping.fee,
      shipping.shippingFee,
      summary.shippingFee,
      totals.shippingFee
    ),
    arrangementFee: number(
      order.assemblyFee,
      order.arrangementFee,
      summary.assemblyFee,
      summary.arrangementFee,
      totals.assemblyFee
    ),
    uniqueCode: number(
      order.uniqueCode,
      order.uniqueCodeAmount,
      summary.uniqueCode,
      totals.uniqueCode
    ),
    totalAmount: number(
      order.totalAmount,
      order.total,
      summary.total,
      totals.total
    ),
    shippingZone: text(
      shippingZone.name ??
        shippingZone ??
        shipping.zoneName ??
        order.shippingZoneName ??
        order.zoneName,
      '—'
    ),
    paymentMethod: text(
      payment.method?.label ??
        payment.method ??
        payment.paymentMethod?.label ??
        payment.paymentMethod ??
        order.paymentMethod?.label ??
        order.paymentMethod,
      '—'
    ),
    paymentProof:
      order.paymentProof ??
      payment.proof ??
      payment.paymentProof ??
      null,
    verifiedAt: order.verifiedAt ?? order.paymentVerifiedAt ?? null,
    rejectionReason: order.rejectionReason ?? order.rejection?.note ?? '',
    history: Array.isArray(history)
      ? history.map((entry) => ({
          ...entry,
          status: displayStatus(entry.status),
          date: displayDate(entry.createdAt ?? entry.date ?? entry.timestamp),
          action: text(entry.action ?? entry.label ?? entry.status),
          actor: text(entry.actor?.name ?? entry.actor ?? entry.by, '—'),
          note: text(entry.note),
        }))
      : [],
  }
}

export function getAdminOverview() {
  return request(() => api.get('/admin/overview'))
}

export async function getAdminOrders(params) {
  const data = await request(() => api.get('/admin/orders', { params }))
  return {
    ...data,
    items: Array.isArray(data?.items) ? data.items.map(mapAdminOrder) : [],
    counts: mapStatusCounts(data?.counts),
  }
}

export async function getAdminOrder(id) {
  const data = await request(() => api.get(`/admin/orders/${encodeURIComponent(id)}`))
  return mapAdminOrder(data)
}

export async function verifyAdminOrder(id) {
  const data = await request(() => api.post(`/admin/orders/${encodeURIComponent(id)}/verify`))
  return mapAdminOrder(data)
}

export async function rejectAdminOrder(id, { reasonCode, note }) {
  const data = await request(() =>
    api.post(`/admin/orders/${encodeURIComponent(id)}/reject`, { reasonCode, note })
  )
  return mapAdminOrder(data)
}

export async function shipAdminOrder(id, courierNote) {
  const data = await request(() =>
    api.post(`/admin/orders/${encodeURIComponent(id)}/ship`, { courierNote })
  )
  return mapAdminOrder(data)
}

export async function completeAdminOrder(id) {
  const data = await request(() =>
    api.post(`/admin/orders/${encodeURIComponent(id)}/complete`)
  )
  return mapAdminOrder(data)
}

export async function getOrderPaymentProof(id) {
  try {
    const response = await api.get(
      `/orders/${encodeURIComponent(id)}/payment-proof`,
      { responseType: 'blob' }
    )
    return response.data
  } catch (error) {
    throw toApiError(error)
  }
}
