import { Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { AdminOrdersProvider } from '../components/admin/AdminOrdersContext'
import { useAuth } from '../context/AuthContext'
import AdminLayout from '../layouts/AdminLayout'
import AdminDashboardPage from '../pages/admin/AdminDashboardPage'
import AdminForbiddenPage from '../pages/admin/AdminForbiddenPage'
import AdminLoginPage from '../pages/admin/AdminLoginPage'
import AdminOrderDetailPage from '../pages/admin/AdminOrderDetailPage'
import AdminOrderReceiptPage from '../pages/admin/AdminOrderReceiptPage'
import AdminOrdersPage from '../pages/admin/AdminOrdersPage'
import AdminProductsPage from '../pages/admin/AdminProductsPage'
import AdminInventoryPage from '../pages/admin/AdminInventoryPage'
import AdminInventoryFormPage from '../pages/admin/AdminInventoryFormPage'
import AdminProductFormPage from '../pages/admin/AdminProductFormPage'
import AdminReportsPage from '../pages/admin/AdminReportsPage'
import AdminSettingsPage from '../pages/admin/AdminSettingsPage'
import AdminEmailTemplatePage from '../pages/admin/AdminEmailTemplatePage'
import AdminProfilePage from '../pages/admin/AdminProfilePage'

function AdminRoute() {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />
  }

  if (user?.role !== 'admin') {
    return <AdminForbiddenPage />
  }

  return <Outlet />
}

function AdminPageComingSoon() {
  return (
    <section className="rounded-2xl border border-[#f3dde3] bg-white p-8 text-center shadow-sm">
      <h1 className="font-display text-2xl italic text-[#c73a63]">Halaman admin</h1>
      <p className="mt-2 text-sm text-[#8a8580]">Modul ini akan tersedia pada tahap pemindahan berikutnya.</p>
      <Link to="/admin/dashboard" className="mt-5 inline-flex rounded-full bg-[#626b45] px-5 py-2.5 text-sm font-semibold text-white">
        Kembali ke Dashboard
      </Link>
    </section>
  )
}

export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<AdminLoginPage />} />
      <Route element={<AdminRoute />}>
        <Route element={<AdminOrdersProvider><AdminLayout /></AdminOrdersProvider>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboardPage />} />
          <Route path="pesanan" element={<AdminOrdersPage />} />
          <Route path="pesanan/:id/struk" element={<AdminOrderReceiptPage />} />
          <Route path="pesanan/:id" element={<AdminOrderDetailPage />} />
          <Route path="produk" element={<AdminProductsPage />} />
          <Route path="produk/tambah" element={<AdminProductFormPage />} />
          <Route path="produk/:id/ubah" element={<AdminProductFormPage />} />
          <Route path="inventaris" element={<AdminInventoryPage />} />
          <Route path="inventaris/tambah" element={<AdminInventoryFormPage />} />
          <Route path="inventaris/:id/ubah" element={<AdminInventoryFormPage />} />
          <Route path="laporan" element={<AdminReportsPage />} />
          <Route path="pengaturan" element={<AdminSettingsPage />} />
          <Route path="pengaturan/template/:key" element={<AdminEmailTemplatePage />} />
          <Route path="profil" element={<AdminProfilePage />} />
          <Route path="*" element={<AdminPageComingSoon />} />
        </Route>
      </Route>
    </Routes>
  )
}
