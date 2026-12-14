import { useCallback, useState } from 'react'
import {
  completeAdminOrder,
  getAdminOrder,
  getAdminOrders,
  rejectAdminOrder,
  shipAdminOrder,
  verifyAdminOrder,
} from '../../services/adminOrderService'
import { AdminOrdersContext } from './adminOrderStore'

export function AdminOrdersProvider({ children }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(0)
  const [counts, setCounts] = useState({})
  const [cards, setCards] = useState({})
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')

  const loadOrders = useCallback(async (params) => {
    setLoading(true)
    setError('')
    try {
      const result = await getAdminOrders(params)
      setOrders(result.items)
      setTotal(Number(result.total) || 0)
      setPage(Number(result.page) || Number(params.page) || 1)
      setPageSize(Number(result.pageSize) || result.items.length)
      setCounts(result.counts ?? {})
      setCards(result.cards ?? {})
      return result
    } catch (requestError) {
      setError(requestError.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const loadOrder = useCallback(async (id) => {
    setDetailLoading(true)
    setDetailError('')
    try {
      const order = await getAdminOrder(id)
      setSelectedOrder(order)
      return order
    } catch (requestError) {
      setSelectedOrder(null)
      setDetailError(requestError.message)
      return null
    } finally {
      setDetailLoading(false)
    }
  }, [])

  const transitionOrder = useCallback(async (id, nextStatus, details = {}) => {
    const operation = {
      Diproses: () => verifyAdminOrder(id),
      Ditolak: () => rejectAdminOrder(id, details),
      Dikirim: () => shipAdminOrder(id, details.courierNote),
      Selesai: () => completeAdminOrder(id),
    }[nextStatus]

    if (!operation) throw new Error('Tindakan status pesanan tidak dikenal.')

    const updatedOrder = await operation()
    setSelectedOrder(updatedOrder)
    setOrders((current) =>
      current.map((order) =>
        order.resourceId === updatedOrder.resourceId ? { ...order, ...updatedOrder } : order
      )
    )
    return updatedOrder
  }, [])

  return (
    <AdminOrdersContext.Provider
      value={{
        orders,
        loading,
        error,
        total,
        page,
        pageSize,
        counts,
        cards,
        selectedOrder,
        detailLoading,
        detailError,
        loadOrders,
        loadOrder,
        transitionOrder,
      }}
    >
      {children}
    </AdminOrdersContext.Provider>
  )
}
