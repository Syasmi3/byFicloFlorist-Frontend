import { lazy, Suspense, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Preloader from './components/ui/Preloader'
import ScrollToHash from './components/layout/ScrollToHash'
import SiteLayout from './components/layout/SiteLayout'
import Footer from './components/landing/Footer'
import ChatbotWidget from './components/chat/ChatbotWidget'
import LandingPage from './pages/LandingPage'
import CustomerHomePage from './pages/CustomerHomePage'
import CatalogPage from './pages/CatalogPage'
import SignUpPage from './pages/SignUpPage'
import SignInPage from './pages/SignInPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import NotFoundPage from './pages/NotFoundPage'
import ProductDetailPage from './pages/ProductDetailPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import MyOrdersPage from './pages/MyOrdersPage'
import OrderReceiptPage from './pages/OrderReceiptPage'
import PaymentPage from './pages/PaymentPage'
import CustomBouquetPage from './pages/CustomBouquetPage'
import GoogleCallbackPage from './pages/GoogleCallbackPage'
import LegalPage from './pages/LegalPage'
import ProfilePage from './pages/ProfilePage'
import { useAuth } from './context/AuthContext'
import RequireCustomer from './components/auth/RequireCustomer'
import RequireLogin from './components/auth/RequireLogin'

const AdminRoutes = lazy(() => import('./routes/adminRoutes'))

export default function App() {
  const { pathname } = useLocation()
  const { isAuthenticated } = useAuth()
  // layar pembuka bunga: di beranda pengunjung dan saat panel admin pertama kali dibuka
  const [loading, setLoading] = useState((pathname === '/' && !isAuthenticated) || pathname.startsWith('/admin'))
  const showChatbot =
    !pathname.startsWith('/admin') &&
    !['/signin', '/signup', '/forgot-password'].includes(pathname)

  return (
    <>
      {loading && <Preloader onFinish={() => setLoading(false)} />}
      <ScrollToHash />
      <Routes>
        <Route path="admin/*" element={<Suspense fallback={loading ? null : <Preloader onFinish={() => {}} />}><AdminRoutes /></Suspense>} />
        <Route element={<SiteLayout />}>
          <Route index element={isAuthenticated ? <CustomerHomePage /> : <LandingPage />} />
          <Route path="catalog" element={<CatalogPage />} />
          <Route path="catalog/:id" element={<ProductDetailPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route element={<RequireCustomer />}>
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="payment/:id" element={<PaymentPage />} />
            <Route path="orders" element={<MyOrdersPage />} />
            <Route path="my-orders" element={<MyOrdersPage />} />
            <Route path="orders/:id/receipt" element={<OrderReceiptPage />} />
          </Route>
          {/* Profil bisa dibuka dari web pelanggan oleh akun apa pun yang login, termasuk admin */}
          <Route element={<RequireLogin />}>
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route path="custom-bouquet" element={<CustomBouquetPage />} />
          <Route path="privacy" element={<LegalPage docKey="privacy" />} />
          <Route path="terms" element={<LegalPage docKey="terms" />} />
        </Route>
        <Route path="signup" element={<SignUpPage />} />
        <Route path="signin" element={<SignInPage />} />
        <Route path="auth/google/callback" element={<GoogleCallbackPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Footer />
      {showChatbot && <ChatbotWidget />}
    </>
  )
}