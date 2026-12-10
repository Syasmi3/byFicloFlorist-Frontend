const ORDERS_KEY = 'ficlo_orders'

const isValidOrder = (order) =>
  order &&
  typeof order.id === 'string' &&
  typeof order.customerName === 'string' &&
  Array.isArray(order.items) &&
  order.items.every(
    (item) =>
      item &&
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      Number.isFinite(item.price) &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
  ) &&
  Number.isFinite(order.subtotal) &&
  Number.isFinite(order.shippingFee) &&
  Number.isFinite(order.arrangementFee) &&
  Number.isFinite(order.uniqueCode) &&
  Number.isFinite(order.total) &&
  typeof order.paymentDeadlineAt === 'string' &&
  Number.isFinite(Date.parse(order.paymentDeadlineAt))

export function readOrders() {
  const stored = localStorage.getItem(ORDERS_KEY)
  if (!stored) return []

  const orders = JSON.parse(stored)
  if (!Array.isArray(orders) || orders.some((order) => !isValidOrder(order))) {
    throw new Error('Data pesanan tidak valid.')
  }
  return orders
}

export function saveOrders(orders) {
  if (!Array.isArray(orders) || orders.some((order) => !isValidOrder(order))) {
    throw new Error('Data pesanan tidak valid.')
  }

  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
  window.dispatchEvent(new Event('ficlo:orders-updated'))
}

export function getCustomerOrders(orders, user) {
  if (!user?.id && !user?.email) return []

  return orders
    .filter(
      (order) =>
        (user.id && order.customerId === user.id) ||
        (user.email &&
          order.customerEmail?.toLowerCase() === user.email.toLowerCase())
    )
    .sort((a, b) => {
      const aCreatedAt = Date.parse(a.createdAt) || 0
      const bCreatedAt = Date.parse(b.createdAt) || 0
      return bCreatedAt - aCreatedAt
    })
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
  const remainingSeconds = Math.max(
    0,
    Math.floor((Date.parse(order.paymentDeadlineAt) - now) / 1000)
  )
  const remainingHours = Math.floor(remainingSeconds / 3600)
  const remainingMinutes = Math.floor((remainingSeconds % 3600) / 60)
  const remainingTime = remainingHours
    ? `${remainingHours} jam ${remainingMinutes} menit`
    : `${remainingMinutes} menit`
  const productName = order.items[0]?.name
  const preparationMessage = productName
    ? `Florist sedang merangkai ${productName}.`
    : `Florist sedang menyiapkan pesanan ${order.id}.`
  const notifications = {
    'waiting-payment': {
      title: 'Segera selesaikan pembayaran',
      message: `Pesanan ${order.id} akan kedaluwarsa dalam ${remainingTime}.`,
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
