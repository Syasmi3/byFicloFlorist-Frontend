import { useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Preloader from './components/ui/Preloader'
import ScrollToHash from './components/layout/ScrollToHash'
import SiteLayout from './components/layout/SiteLayout'
import LandingPage from './pages/LandingPage'
import CatalogPage from './pages/CatalogPage'
import SignUpPage from './pages/SignUpPage'
import SignInPage from './pages/SignInPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  const { pathname } = useLocation()
  const [loading, setLoading] = useState(pathname === '/')

  return (
    <>
      {loading && <Preloader onFinish={() => setLoading(false)} />}
      <ScrollToHash />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="catalog" element={<CatalogPage />} />
        </Route>
        <Route path="signup" element={<SignUpPage />} />
        <Route path="signin" element={<SignInPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}