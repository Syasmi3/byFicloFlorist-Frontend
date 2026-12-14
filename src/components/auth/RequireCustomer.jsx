import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function RequireCustomer() {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/signin" replace state={{ from: location }} />
  }
  if (user?.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />
  }
  if (user?.role !== 'customer') {
    return <Navigate to="/signin" replace state={{ from: location }} />
  }

  return <Outlet />
}
