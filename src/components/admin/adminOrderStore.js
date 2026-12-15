import { createContext, useContext } from 'react'

export const AdminOrdersContext = createContext(null)

export function useAdminOrders() {
  const context = useContext(AdminOrdersContext)
  if (!context) {
    throw new Error('useAdminOrders must be used inside the admin orders provider.')
  }
  return context
}

// Struk terbit otomatis saat pembayaran diverifikasi (receipt_issued_at di backend).
export function isAdminOrderReceiptAvailable(order) {
  return Boolean(order?.receiptAvailable || ['processing', 'shipped', 'completed'].includes(order?.statusCode))
}
