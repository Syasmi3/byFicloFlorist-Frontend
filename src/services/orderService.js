import api, { toApiError } from './api'

async function request(operation) {
  try {
    const { data } = await operation()
    return data?.data ?? data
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

// Kode status backend -> kosakata status halaman pelanggan.
// awaiting_verification tetap "menunggu pembayaran" dengan paymentStatus pending-verification.
const BACKEND_STATUS = {
  pending_payment: { status: 'waiting-payment', paymentStatus: 'unpaid' },
  awaiting_verification: { status: 'waiting-payment', paymentStatus: 'pending-verification' },
  rejected: { status: 'rejected', paymentStatus: 'rejected' },
  processing: { status: 'processing', paymentStatus: 'verified' },
  shipped: { status: 'shipped', paymentStatus: 'verified' },
  completed: { status: 'completed', paymentStatus: 'verified' },
  expired: { status: 'expired', paymentStatus: 'expired' },
  cancelled: { status: 'cancelled', paymentStatus: '' },
}

export function mapCustomerOrder(order = {}) {
  const customer = order.customer ?? order.user ?? {}
    const totals =
    order.totals ?? order.pricing ?? order.summary ?? order.payment ?? {}
  const sourceItems = Array.isArray(order.items) ? order.items : []
  const resourceId = order.id ?? order.uuid ?? order.orderId
  const recipient = order.recipient && typeof order.recipient === 'object' ? order.recipient : {}
  const delivery = order.delivery ?? {}

  return {
    ...order,
    resourceId: text(resourceId),
    id: text(order.orderNumber ?? order.number ?? order.code ?? resourceId),
    createdAt: order.createdAt ?? order.orderedAt ?? '',
    backendStatus: order.status ?? '',
    status: BACKEND_STATUS[order.status]?.status ?? order.status ?? '',
    paymentStatus: BACKEND_STATUS[order.status]?.paymentStatus ?? order.paymentStatus ?? '',
    paymentDeadlineAt:
      order.paymentInstructions?.deadline ?? order.paymentDeadlineAt ?? order.paymentDeadline ?? '',
    paymentVerifiedAt: order.paidAt ?? order.paymentVerifiedAt ?? order.verifiedAt ?? '',
    paymentSenderName:
      order.payment?.senderName ?? order.senderName ?? order.paymentSenderName ?? '',
    paymentRejectReason: text(order.payment?.rejectReason ?? ''),
    paymentRejectNote: text(order.payment?.rejectNote ?? ''),
    // rekening tujuan dari Pengaturan admin (hanya ada selama pesanan masih bisa dibayar)
    paymentInstructions: order.paymentInstructions ?? null,
    customerName: text(
      recipient.name ?? order.recipientName ?? customer.name ?? order.customerName,
      'Pelanggan'
    ),
    recipient: text(recipient.name ?? order.recipientName ?? customer.name ?? order.customerName),
    phone: text(recipient.phone ?? order.recipientPhone ?? customer.phone ?? order.phone),
    fulfillment: delivery.method ?? order.deliveryMethod ?? order.fulfillment ?? 'delivery',
    address: text(recipient.address ?? order.address?.fullAddress ?? order.address ?? order.deliveryAddress),
    city: text(recipient.districtCity ?? order.districtCity ?? order.city),
    postalCode: text(recipient.postalCode ?? order.postalCode),
    deliveryDate: delivery.date ?? order.deliveryDate ?? '',
    deliveryTime: delivery.slot ?? order.deliverySlot ?? order.deliveryTime ?? '',
    accountName: text(customer.name ?? order.customerName),
    items: sourceItems.map((item, index) => ({
      ...item,
      id: text(item.id ?? item.productId, `${resourceId ?? 'item'}-${index}`),
      type: item.type === 'addon' || String(item.id ?? '').startsWith('addon-') ? 'addon' : 'product',
      name: text(item.productName ?? item.name ?? item.product?.name, 'Produk'),
      image: item.image ?? item.product?.image ?? '',
      price: number(item.unitPrice, item.price),
      quantity: number(item.quantity, item.qty),
      size: text(item.variantLabel ?? item.variantName ?? item.variant),
      color: text(item.color),
    })),
    subtotal: number(order.subtotal, totals.subtotal),
      shippingFee: number(
      order.shippingFee,
      order.shipping,
      totals.shippingFee,
      totals.shipping?.fee
    ),
    arrangementFee: number(order.assemblyFee, order.arrangementFee, totals.assemblyFee),
        uniqueCode: number(
      order.uniqueCode,
      order.uniqueCodeAmount,
      totals.uniqueCode,
      totals.uniqueCodeAmount
    ),
    total: number(
      order.total,
      order.totalAmount,
      totals.total,
      totals.totalAmount,
      totals.grandTotal
    ),
    quoteToken: order.quoteToken,
  }
}

export async function getCheckoutInfo() {
  const info = await request(() => api.get('/orders/checkout-info'))
  return {
    ...info,
    zones: Array.isArray(info?.zones)
      ? info.zones.map((zone) => ({
          ...zone,
          fee: number(zone.fee, zone.shippingFee),
        }))
      : [],
    addOns: Array.isArray(info?.addOns) ? info.addOns : [],
  }
}

export async function previewOrder(payload) {
  const preview = await request(() => api.post('/orders/preview', payload))
  // Backend mengirim angka di dalam `summary`:
  // summary{subtotal, addOnsTotal, assemblyFee, shipping{fee}, uniqueCode, total}
  const summary = preview?.summary ?? preview ?? {}
  const shipping = summary.shipping ?? {}
  return {
    ...preview,
    subtotal: number(summary.subtotal, summary.itemsSubtotal),
    shippingFee: number(shipping.fee, summary.shippingFee),
    arrangementFee: number(summary.assemblyFee, summary.arrangementFee),
    uniqueCode: number(summary.uniqueCode),
    total: number(summary.total, summary.totalAmount),
    quoteToken: preview?.quoteToken ?? summary.quoteToken,
  }
}

export async function createOrder(payload) {
  const order = await request(() => api.post('/orders', payload))
  return mapCustomerOrder(order)
}

export async function getCustomerOrders(params = { page: 1 }) {
  const result = await request(() => api.get('/orders', { params }))
  return {
    ...result,
    items: Array.isArray(result?.items) ? result.items.map(mapCustomerOrder) : [],
  }
}

export async function getCustomerOrder(id) {
  const order = await request(() => api.get(`/orders/${encodeURIComponent(id)}`))
  return mapCustomerOrder(order)
}

export async function uploadPaymentProof(id, { file, senderName, transferDate }) {
  const formData = new FormData()
  formData.append('proof', file)
  formData.append('senderName', senderName)
  formData.append('transferDate', transferDate)

  const order = await request(() =>
    api.post(`/orders/${encodeURIComponent(id)}/payment-proof`, formData)
  )
  return mapCustomerOrder(order)
}

export async function getOrderReceiptData(id) {
  const receipt = await request(() =>
    api.get(`/orders/${encodeURIComponent(id)}/receipt/data`)
  )
  return mapCustomerOrder(receipt)
}

export function getOrderStatus(order, now = Date.now()) {
  if (
    order.status === 'waiting-payment' &&
    order.paymentStatus === 'pending-verification'
  ) {
    return 'pending-verification'
  }
  if (
    order.status === 'waiting-payment' &&
    order.paymentDeadlineAt &&
    Date.parse(order.paymentDeadlineAt) <= now
  ) {
    return 'expired'
  }
  return order.status
}

export function isReceiptAvailable(order) {
  return (
    order.paymentStatus === 'verified' ||
    Boolean(order.paymentVerifiedAt) ||
    ['verified', 'payment-verified', 'processing', 'preparing', 'shipped', 'delivered', 'completed']
      .includes(order.status)
  )
}

export function getOrderNotification(order, now = Date.now()) {
  const status = getOrderStatus(order, now)
  const deadline = Date.parse(order.paymentDeadlineAt)
  const remainingSeconds = Number.isFinite(deadline)
    ? Math.max(0, Math.floor((deadline - now) / 1000))
    : null
  const remainingHours = remainingSeconds === null
    ? null
    : Math.floor(remainingSeconds / 3600)
  const remainingMinutes = remainingSeconds === null
    ? null
    : Math.floor((remainingSeconds % 3600) / 60)
  const remainingTime = remainingSeconds === null
    ? null
    : remainingHours
      ? `${remainingHours} jam ${remainingMinutes} menit`
      : `${remainingMinutes} menit`
  const productName = order.items?.[0]?.name
  const preparationMessage = productName
    ? `Florist sedang merangkai ${productName}.`
    : `Florist sedang menyiapkan pesanan ${order.id}.`
  const notifications = {
    'waiting-payment': {
      title: 'Segera selesaikan pembayaran',
      message: remainingTime
        ? `Pesanan ${order.id} akan kedaluwarsa dalam ${remainingTime}.`
        : `Selesaikan pembayaran pesanan ${order.id} sebelum batas pembayaran.`,
    },
    'pending-verification': {
      title: 'Bukti pembayaran sedang diverifikasi',
      message: `Admin sedang memeriksa bukti transfer pesanan ${order.id}.`,
    },
    verified: {
      title: 'Struk digital sudah terbit',
      message: `Pembayaran ${order.id} terverifikasi oleh admin.`,
    },
    'payment-verified': {
      title: 'Struk digital sudah terbit',
      message: `Pembayaran ${order.id} terverifikasi oleh admin.`,
    },
    processing: {
      title: 'Pesanan sedang disiapkan',
      message: preparationMessage,
    },
    preparing: {
      title: 'Pesanan sedang disiapkan',
      message: preparationMessage,
    },
    shipped: {
      title: 'Pesanan sedang dikirim',
      message: `Pesanan ${order.id} sedang dalam perjalanan.`,
    },
    delivered: {
      title: 'Pesanan selesai',
      message: `Pesanan ${order.id} telah selesai.`,
    },
    completed: {
      title: 'Pesanan selesai',
      message: `Pesanan ${order.id} telah selesai.`,
    },
    expired: {
      title: 'Pembayaran kedaluwarsa',
      message: `Batas pembayaran pesanan ${order.id} telah lewat.`,
    },
    cancelled: {
      title: 'Pesanan dibatalkan',
      message: `Pesanan ${order.id} telah dibatalkan.`,
    },
    rejected: {
      title: 'Pesanan perlu ditinjau',
      message: `Periksa kembali status pesanan ${order.id}.`,
    },
  }
  const content = notifications[status] ?? {
    title: 'Pembaruan pesanan',
    message: `Periksa status pesanan ${order.id}.`,
  }

  return {
    id: `${order.id}:${status}`,
    orderId: order.id,
    status,
    createdAt: order.updatedAt ?? order.createdAt ?? order.paymentDeadlineAt,
    ...content,
  }
}
