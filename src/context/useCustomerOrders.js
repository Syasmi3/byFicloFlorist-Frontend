import { useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import { getCustomerOrders } from '../services/orderService'

export function useCustomerOrders() {
  const { user, isAuthenticated } = useAuth()
  const userKey = isAuthenticated ? user?.id ?? user?.email?.toLowerCase() ?? '' : ''
  const [snapshot, setSnapshot] = useState({
    userKey: '',
    orders: [],
    error: '',
    loading: false,
  })

  useEffect(() => {
    let active = true
    if (!userKey) {
      setSnapshot({ userKey, orders: [], error: '', loading: false })
      return () => {
        active = false
      }
    }

    setSnapshot((current) => ({
      userKey,
      orders: current.userKey === userKey ? current.orders : [],
      error: '',
      loading: true,
    }))
    getCustomerOrders({ page: 1 })
      .then(({ items }) => {
        if (active) setSnapshot({ userKey, orders: items, error: '', loading: false })
      })
      .catch((error) => {
        if (active) {
          setSnapshot({
            userKey,
            orders: [],
            error:
              error?.status === 401
                ? 'Sesi login berakhir. Silakan masuk kembali untuk melihat pesanan.'
                : error.message,
            loading: false,
          })
        }
      })

    return () => {
      active = false
    }
  }, [userKey])

  const isCurrentUser = snapshot.userKey === userKey
  return {
    user,
    orders: isCurrentUser ? snapshot.orders : [],
    error: isCurrentUser ? snapshot.error : '',
    loading: isCurrentUser ? snapshot.loading : Boolean(userKey),
  }
}
