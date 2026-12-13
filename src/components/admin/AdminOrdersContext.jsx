import { useState } from 'react'
import { adminOrdersMock } from '../../data/adminMock'
import { AdminOrdersContext } from './adminOrderStore'

const ADMIN_ORDERS_KEY = 'ficlo_admin_orders_v1'

const allowedTransitions = {
  'Menunggu Verifikasi': ['Diproses', 'Ditolak'],
  Diproses: ['Dikirim'],
  Dikirim: ['Selesai'],
}

function readOrders() {
  try {
    const stored = window.localStorage.getItem(ADMIN_ORDERS_KEY)
    if (!stored) return { orders: adminOrdersMock, error: '' }

    const parsed = JSON.parse(stored)
    if (
      !Array.isArray(parsed) ||
      parsed.some(
        (order) =>
          !order ||
          typeof order.id !== 'string' ||
          typeof order.status !== 'string' ||
          !Array.isArray(order.history)
      )
    ) {
      throw new Error('Stored order data has an invalid shape.')
    }

    return { orders: parsed, error: '' }
  } catch (error) {
    console.error('Unable to read demo admin orders from local storage.', error)
    return {
      orders: [],
      error: 'Data pesanan demo tidak dapat dibaca dari penyimpanan browser.',
    }
  }
}

function getTimestamp() {
  return `${new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(new Date())} WIB`
}

export function AdminOrdersProvider({ children }) {
  const [initialState] = useState(readOrders)
  const [orders, setOrders] = useState(initialState.orders)
  const [storageError, setStorageError] = useState(initialState.error)

  function transitionOrder(orderId, nextStatus, details = {}) {
    if (storageError) throw new Error(storageError)

    const order = orders.find((candidate) => candidate.id === orderId)
    if (!order) throw new Error('Pesanan tidak ditemukan.')

    if (!allowedTransitions[order.status]?.includes(nextStatus)) {
      throw new Error(`Pesanan tidak dapat diubah dari ${order.status} ke ${nextStatus}.`)
    }

    const reason = details.reason?.trim()
    const courierNote = details.courierNote?.trim()
    if (nextStatus === 'Ditolak' && !reason) {
      throw new Error('Alasan penolakan wajib diisi.')
    }
    if (nextStatus === 'Dikirim' && !courierNote) {
      throw new Error('Catatan kurir wajib diisi sebelum pesanan dikirim.')
    }

    const timestamp = getTimestamp()
    const actionByStatus = {
      Diproses: 'Pembayaran diverifikasi',
      Ditolak: 'Pembayaran ditolak',
      Dikirim: 'Pesanan diserahkan ke kurir',
      Selesai: 'Pesanan ditandai selesai',
    }
    const historyEntry = {
      status: nextStatus,
      date: timestamp,
      action: actionByStatus[nextStatus],
      actor: 'Admin by.Ficlo',
      ...(nextStatus === 'Ditolak' ? { note: reason } : {}),
      ...(nextStatus === 'Dikirim' ? { note: courierNote } : {}),
    }
    const updatedOrder = {
      ...order,
      status: nextStatus,
      action: 'Detail',
      history: [...order.history, historyEntry],
      ...(nextStatus === 'Diproses' ? { verifiedAt: timestamp } : {}),
      ...(nextStatus === 'Ditolak' ? { rejectionReason: reason } : {}),
      ...(nextStatus === 'Dikirim' ? { courierNote } : {}),
      ...(nextStatus === 'Selesai' ? { completedAt: timestamp } : {}),
    }
    const nextOrders = orders.map((candidate) =>
      candidate.id === orderId ? updatedOrder : candidate
    )

    try {
      window.localStorage.setItem(ADMIN_ORDERS_KEY, JSON.stringify(nextOrders))
    } catch (error) {
      console.error('Unable to save demo admin order changes.', error)
      throw new Error('Perubahan pesanan tidak dapat disimpan di browser.')
    }

    setOrders(nextOrders)
    setStorageError('')
    return updatedOrder
  }

  return (
    <AdminOrdersContext.Provider value={{ orders, storageError, transitionOrder }}>
      {children}
    </AdminOrdersContext.Provider>
  )
}
