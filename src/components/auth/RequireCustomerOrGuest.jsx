import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function RequireCustomerOrGuest() {
  const { isAdmin } = useAuth()

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />
  }

  return <Outlet />
}
