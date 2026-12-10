import { useCallback, useEffect, useMemo, useState } from 'react'
import { getOrderNotification } from '../services/orderService'
import { useCustomerOrders } from './useCustomerOrders'

const READ_NOTIFICATIONS_KEY = 'ficlo_notifications_read'

function readNotificationIds() {
  const stored = localStorage.getItem(READ_NOTIFICATIONS_KEY)
  if (!stored) return []

  const ids = JSON.parse(stored)
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== 'string')) {
    throw new Error('Data notifikasi tidak valid.')
  }
  return ids
}

function saveNotificationIds(ids) {
  localStorage.setItem(
    READ_NOTIFICATIONS_KEY,
    JSON.stringify(ids.slice(-500))
  )
  window.dispatchEvent(new Event('ficlo:notifications-updated'))
}

export function useOrderNotifications() {
  const { orders, error: ordersError } = useCustomerOrders()
  const [now, setNow] = useState(() => Date.now())
  const [readState, setReadState] = useState(() => {
    try {
      return { ids: readNotificationIds(), error: '' }
    } catch (error) {
      console.error('Status notifikasi gagal dibaca.', error)
      return { ids: [], error: 'Status notifikasi tidak dapat dimuat.' }
    }
  })

  useEffect(() => {
    const updateReadState = () => {
      try {
        setReadState({ ids: readNotificationIds(), error: '' })
      } catch (error) {
        console.error('Status notifikasi gagal dibaca.', error)
        setReadState({
          ids: [],
          error: 'Status notifikasi tidak dapat dimuat.',
        })
      }
    }
    const timer = window.setInterval(() => setNow(Date.now()), 60000)
    window.addEventListener('ficlo:notifications-updated', updateReadState)
    window.addEventListener('storage', updateReadState)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('ficlo:notifications-updated', updateReadState)
      window.removeEventListener('storage', updateReadState)
    }
  }, [])

  const readIds = useMemo(() => new Set(readState.ids), [readState.ids])
  const notifications = useMemo(
    () =>
      orders.map((order) => {
        const notification = getOrderNotification(order, now)
        return { ...notification, read: readIds.has(notification.id) }
      }),
    [now, orders, readIds]
  )
  const unreadCount = notifications.filter((notification) => !notification.read).length

  const markRead = useCallback((notificationId) => {
    try {
      const ids = new Set(readNotificationIds())
      ids.add(notificationId)
      const next = [...ids]
      saveNotificationIds(next)
      setReadState({ ids: next, error: '' })
    } catch (error) {
      console.error('Notifikasi gagal ditandai sudah dibaca.', error)
      setReadState((current) => ({
        ...current,
        error: 'Notifikasi tidak dapat diperbarui.',
      }))
    }
  }, [])

  const markAllRead = useCallback(() => {
    let existingIds
    try {
      existingIds = readNotificationIds()
    } catch (error) {
      console.error('Status notifikasi gagal dibaca.', error)
      setReadState({
        ids: [],
        error: 'Status notifikasi tidak dapat dimuat.',
      })
      return
    }

    const next = [
      ...new Set([...existingIds, ...notifications.map(({ id }) => id)]),
    ]
    try {
      saveNotificationIds(next)
      setReadState({ ids: next, error: '' })
    } catch (error) {
      console.error('Notifikasi gagal ditandai sudah dibaca.', error)
      setReadState((current) => ({
        ...current,
        error: 'Notifikasi tidak dapat diperbarui.',
      }))
    }
  }, [notifications])

  return {
    notifications,
    unreadCount,
    error: ordersError || readState.error,
    markRead,
    markAllRead,
  }
}
