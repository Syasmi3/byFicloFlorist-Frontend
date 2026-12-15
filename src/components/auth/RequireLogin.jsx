import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// Halaman yang boleh dibuka akun apa pun yang sudah login (pelanggan maupun admin),
// misalnya Profil saya. Halaman khusus pelanggan tetap pakai RequireCustomer.
export default function RequireLogin() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) return <Navigate to="/signin" replace state={{ from: location }} />
  return <Outlet />
}
