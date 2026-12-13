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
  return value === undefined ? 0 : Number(value)
}

const statusLabels = {
  'waiting-payment': 'Menunggu Pembayaran',
  waiting_payment: 'Menunggu Pembayaran',
  'pending-verification': 'Menunggu Verifikasi',
  pending_verification: 'Menunggu Verifikasi',
  verified: 'Diproses',
  payment_verified: 'Diproses',
  processing: 'Diproses',
  in_progress: 'Diproses',
  shipped: 'Dikirim',
  in_transit: 'Dikirim',
  completed: 'Selesai',
  delivered: 'Selesai',
  rejected: 'Ditolak',
  expired: 'Kedaluwarsa',
  cancelled: 'Dibatalkan',
}

function displayStatus(value) {
  return statusLabels[value] ?? value ?? 'Status tidak diketahui'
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
  const totals = order.totals ?? order.pricing ?? {}
  const items = Array.isArray(order.items) ? order.items : []
  const shippingZone = order.shippingZone ?? order.zone ?? {}
  const history = order.history ?? order.statusHistory ?? []
  const resourceId = order.id ?? order.uuid ?? order.orderId
  const id = order.orderNumber ?? order.number ?? order.code ?? resourceId

  return {
    ...order,
    resourceId: text(resourceId),
    id: text(id),
    status: displayStatus(order.status),
    customer: text(customer.name ?? order.customerName ?? order.recipientName, '—'),
    phone: text(customer.phone ?? order.customerPhone ?? order.recipientPhone, '—'),
    address: text(
      order.address?.fullAddress ??
        order.address ??
        order.deliveryAddress?.fullAddress ??
        order.deliveryAddress,
      '—'
    ),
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
    subtotal: number(order.subtotal, totals.subtotal, order.itemsSubtotal),
    shipping: number(order.shippingFee, order.shipping, totals.shippingFee),
    arrangementFee: number(order.assemblyFee, order.arrangementFee, totals.assemblyFee),
    uniqueCode: number(order.uniqueCode, order.uniqueCodeAmount, totals.uniqueCode),
    totalAmount: number(order.totalAmount, order.total, totals.total),
    shippingZone: text(shippingZone.name ?? order.shippingZoneName ?? order.zoneName, '—'),
    paymentMethod: text(order.paymentMethod?.label ?? order.paymentMethod, '—'),
    paymentProof: order.paymentProof ?? null,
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
