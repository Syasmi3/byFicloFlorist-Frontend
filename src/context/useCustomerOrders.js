import { useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { getCustomerOrders, readOrders } from '../services/orderService'

function loadCustomerOrders(user, userKey) {
  if (!userKey) return { userKey, orders: [], error: '' }

  try {
    return {
      userKey,
      orders: getCustomerOrders(readOrders(), user),
      error: '',
    }
  } catch (error) {
    console.error('Pesanan pelanggan gagal dibaca.', error)
    return {
      userKey,
      orders: [],
      error: 'Riwayat pesanan tidak dapat dimuat.',
    }
  }
}

export function useCustomerOrders() {
  const { user } = useAuth()
  const userKey = user?.id ?? user?.email?.toLowerCase() ?? ''
  const [snapshot, setSnapshot] = useState(() => loadCustomerOrders(user, userKey))

  useEffect(() => {
    const refresh = () => setSnapshot(loadCustomerOrders(user, userKey))
    refresh()
    window.addEventListener('ficlo:orders-updated', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('ficlo:orders-updated', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [user, userKey])

  const currentUserSnapshot = snapshot.userKey === userKey
  return {
    user,
    orders: currentUserSnapshot ? snapshot.orders : [],
    error: currentUserSnapshot ? snapshot.error : '',
  }
}
