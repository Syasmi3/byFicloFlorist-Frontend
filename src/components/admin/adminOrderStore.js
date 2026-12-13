import { createContext, useContext } from 'react'

export const AdminOrdersContext = createContext(null)

export function useAdminOrders() {
  const context = useContext(AdminOrdersContext)
  if (!context) {
    throw new Error('useAdminOrders must be used inside the admin orders provider.')
  }
  return context
}

export function isAdminOrderReceiptAvailable(order) {
  return Boolean(
    order?.verifiedAt ||
      ['Diproses', 'Dikirim', 'Selesai'].includes(order?.status) ||
      ['verified', 'payment-verified'].includes(order?.paymentStatus)
  )
}
