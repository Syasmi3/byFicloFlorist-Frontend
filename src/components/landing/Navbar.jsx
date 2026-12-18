import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import logo from '../../assets/logo.png'
import profileAvatar from '../../assets/customer-home/profile-avatar.png'
import { useAuth } from '../../context/AuthContext'
import { useOrderNotifications } from '../../context/useOrderNotifications'
import { useCart } from '../../context/useCart'

const COPY = {
  navLabel: 'Main navigation',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  orderNow: 'Order Now!',
  signOut: 'Sign Out',
}

const NAV_LINKS = [
  { label: 'Home', href: '/#home' },
  { label: 'Our Catalog', href: '/#catalog' },
  { label: 'How To Order', href: '/#how-to-order' },
  { label: 'Create Your Bouquet', href: '/custom-bouquet', requiresCustomer: true },
  { label: 'Contact Us', href: '/#contact' },
]

const CUSTOMER_NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'My Cart', to: '/cart' },
  { label: 'My Orders', to: '/catalog' },
  { label: 'Custome Bouquet', to: '/custom-bouquet' },
]

function GlobeIcon({ small = false }) {
  return (
    <svg
      className={small ? 'h-4 w-4' : 'h-5 w-5'}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  )
}

function getCurrentLang() {
  return document.cookie.includes('googtrans=/en/id') ? 'id' : 'en'
}

function changeLanguage(next) {
  const select = document.querySelector('.goog-te-combo')
  if (!select) return false
  select.value = next
  select.dispatchEvent(new Event('change'))
  return true
}

function formatNotificationTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const today = new Date()
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const dateStart = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const daysAgo = Math.round((todayStart - dateStart) / 86400000)
  if (daysAgo === 0) {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date).replace(':', '.')
  }
  if (daysAgo === 1) return 'Kemarin'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(date)
}

function LanguageToggle({ className = '', showName = false }) {
  const [lang, setLang] = useState(getCurrentLang)
  const isEnglish = lang === 'en'
  const hint = isEnglish
    ? 'Language: English. Click to switch to Indonesian'
    : 'Bahasa: Indonesia. Klik untuk ganti ke Inggris'

  return (
    <button
      type="button"
      translate="no"
      onClick={() => {
        const next = isEnglish ? 'id' : 'en'
        if (changeLanguage(next)) setLang(next)
      }}
      aria-label={hint}
      title={hint}
      className={`relative items-center ${showName ? 'h-10 gap-1.5' : 'flex-col gap-0.5'} ${className}`}
    >
      {/* versi navbar desktop: tulisan ENG/IND kecil di atas ikon globe supaya hemat tempat */}
      {!showName && (
        <span
          aria-hidden="true"
          className={`text-[9px] font-bold leading-none tracking-wide ${
            isEnglish ? 'text-brand-green' : 'text-neutral-600'
          }`}
        >
          {isEnglish ? 'ENG' : 'IND'}
        </span>
      )}
      <span
        className={`flex items-center justify-center transition ${showName ? 'h-10 w-10 rounded-xl' : 'h-8 w-8 rounded-lg'} ${
          isEnglish
            ? 'bg-brand-gradient text-white hover:brightness-95'
            : 'bg-neutral-300 text-neutral-600 hover:bg-neutral-400/60'
        }`}
      >
        <GlobeIcon small={!showName} />
      </span>

      {showName && (
        <span className="text-base font-bold text-spring-green">
          {isEnglish ? 'English' : 'Bahasa Indonesia'}
        </span>
      )}
    </button>
  )
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const { user, isAuthenticated, logout } = useAuth()
  const { itemCount } = useCart()
  const {
    notifications,
    unreadCount,
    error: notificationError,
    markRead,
  } = useOrderNotifications()
  const navigate = useNavigate()
  const { pathname, hash } = useLocation()

  const closeMenu = () => setIsOpen(false)
  const headerRef = useRef(null)

  // Dropdown Profil (elemen <details>) menutup sendiri saat klik di luar,
  // saat dropdown lain dibuka, atau saat pindah halaman.
  useEffect(() => {
    const closeOthers = (event) => {
      headerRef.current?.querySelectorAll('details[open]').forEach((d) => {
        if (!d.contains(event.target)) d.open = false
      })
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') headerRef.current?.querySelectorAll('details[open]').forEach((d) => { d.open = false })
    }
    document.addEventListener('pointerdown', closeOthers)
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOthers)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [])
  useEffect(() => {
    headerRef.current?.querySelectorAll('details[open]').forEach((d) => { d.open = false })
    setIsNotificationsOpen(false)
    setIsOpen(false)
  }, [pathname, hash])
  const getNavLinkProps = (link) =>
    link.requiresCustomer && !isAuthenticated
      ? { to: '/signin', state: { from: link.href } }
      : { to: link.href }

  useEffect(() => {
    if (!isNotificationsOpen) return undefined

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsNotificationsOpen(false)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isNotificationsOpen])

  const handleSignOut = () => {
    closeMenu()
    logout()
    navigate('/')
  }

  if (isAuthenticated) {
    return (
      <header ref={headerRef} className="sticky top-0 z-50 bg-ivory">
        <nav
          className="mx-auto flex h-14 w-full max-w-[1280px] items-center justify-between px-4 md:h-14 md:px-12 lg:h-16 xl:h-20 xl:px-[70px]"
          aria-label={COPY.navLabel}
        >
          <Link to="/" onClick={closeMenu} className="shrink-0">
            <img
              src={logo}
              alt="by.ficlo Bouquet & Dekorasi"
              className="h-10 w-auto md:h-[42px] lg:h-12 xl:h-[60px]"
            />
          </Link>

          <ul className="hidden items-center gap-5 md:flex xl:gap-[30px]">
            {CUSTOMER_NAV_LINKS.map((link) => {
              const active =
                link.label === 'Home'
                  ? pathname === '/' && !hash
                  : link.label === 'My Cart'
                    ? pathname === '/cart'
                    : link.label === 'My Orders'
                      ? pathname.startsWith('/catalog') ||
                        pathname.startsWith('/checkout') ||
                        pathname.startsWith('/payment') ||
                        pathname.startsWith('/orders') ||
                        pathname.startsWith('/my-orders')
                      : link.label === 'Custome Bouquet'
                        ? pathname === '/custom-bouquet'
                        : false
              return (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className={`text-xs font-bold transition-colors lg:text-sm xl:text-base ${
                      active
                        ? 'text-[#3a3f23] underline underline-offset-4'
                        : 'text-spring-green hover:text-brand-green'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              )
            })}
            <li>
              <details className="group relative">
                <summary className="cursor-pointer list-none text-xs font-bold text-spring-green hover:text-brand-green lg:text-sm xl:text-base [&::-webkit-details-marker]:hidden">
                  Profile
                </summary>
                <div className="absolute right-0 top-full z-50 mt-3 w-56 rounded-xl border border-[#ede6d6] bg-white p-3 shadow-lg">
                  <p className="truncate text-sm font-semibold text-neutral-800">{user?.name || (user?.role === 'admin' ? 'Admin' : 'Pelanggan')}</p>
                  <p className="truncate text-xs text-neutral-600">{user?.email}</p>
                  <Link to="/profile" className="mt-3 block rounded-lg px-3 py-2 text-sm font-semibold text-spring-green hover:bg-sage">
                    Profil saya
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="mt-3 w-full rounded-lg bg-sage px-3 py-2 text-left text-sm font-semibold text-brand-green"
                  >
                    Sign Out
                  </button>
                </div>
              </details>
            </li>
          </ul>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-expanded={isNotificationsOpen}
              aria-controls="order-notifications"
              onClick={() => setIsNotificationsOpen((open) => !open)}
              className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#f4f4f4] bg-white text-neutral-500 lg:h-9 lg:w-9 xl:h-11 xl:w-11"
              aria-label={`Notifikasi pesanan${unreadCount ? `, ${unreadCount} belum dibaca` : ''}`}
            >
              <svg className="h-4 w-4 xl:h-5 xl:w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 22a2.25 2.25 0 0 0 2.18-1.7H9.82A2.25 2.25 0 0 0 12 22Zm7-5.3-1.7-2.1V10a5.3 5.3 0 0 0-4.3-5.2V4a1 1 0 0 0-2 0v.8A5.3 5.3 0 0 0 6.7 10v4.6L5 16.7V19h14v-2.3Z" />
              </svg>
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-raspberry ring-2 ring-white"
                />
              )}
            </button>
            {isNotificationsOpen && (
              <>
                <button
                  type="button"
                  aria-label="Tutup notifikasi"
                  onClick={() => setIsNotificationsOpen(false)}
                  className="fixed inset-0 z-40 cursor-default bg-black/10"
                />
                <section
                  id="order-notifications"
                  aria-label="Notifikasi pesanan"
                  className="fixed top-[84px] z-50 max-h-[calc(100vh-7rem)] w-[min(452px,calc(100vw-2rem))] overflow-hidden rounded-[20px] border border-[#ede6d6] bg-white shadow-[0_8px_24px_rgba(46,45,36,0.12)] lg:top-24 xl:top-[119px]"
                  style={{ right: 'max(16px, calc(4.5vw - (100vw - 100%)))' }}
                >
                  {notificationError ? (
                    <p role="alert" className="p-4 text-sm text-raspberry">
                      {notificationError}
                    </p>
                  ) : notifications.length > 0 ? (
                    <ul className="max-h-[calc(100vh-7rem)] divide-y divide-[#ede6d6] overflow-y-auto px-4">
                      {notifications.slice(0, 3).map((notification) => {
                        const paymentPending =
                          notification.status === 'waiting-payment' ||
                          notification.status === 'pending-verification' ||
                          notification.status === 'expired'
                        const receiptReady =
                          notification.status === 'verified' ||
                          notification.status === 'payment-verified'

                        return (
                          <li key={notification.id}>
                            <Link
                              to={
                                notification.status === 'waiting-payment'
                                  ? `/checkout?order=${encodeURIComponent(notification.orderId)}`
                                  : `/orders#order-${encodeURIComponent(notification.orderId)}`
                              }
                              onClick={() => {
                                markRead(notification.id)
                                setIsNotificationsOpen(false)
                              }}
                              className="block transition hover:bg-[#faf8f1] focus-visible:outline-2 focus-visible:outline-brand-green"
                            >
                              <span className="flex min-h-[52px] items-center gap-2.5">
                                <span
                                  aria-hidden="true"
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                                    paymentPending
                                      ? 'bg-[#f3d3da] text-[#a64b62]'
                                      : receiptReady
                                        ? 'bg-[#f5f7ea] text-[#5b6540]'
                                        : 'bg-[#fff8e6] text-[#5b6540]'
                                  }`}
                                >
                                  <svg
                                    className="h-4 w-4"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    {paymentPending ? (
                                      <path d="M12 8v4l2.5 1.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                    ) : receiptReady ? (
                                      <path d="M7 3h10v18l-2-1.2-3 1.8-3-1.8L7 21V3Zm3 5h4m-4 4h4" />
                                    ) : (
                                      <path d="M3 7h12v10H3zM15 10h4l3 3v4h-7zM7 20a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
                                    )}
                                  </svg>
                                </span>
                                <span className="min-w-0 flex-1 py-2">
                                  <span className={`block truncate text-xs font-semibold ${
                                    notification.read ? 'text-[#6b7355]' : 'text-[#454d31]'
                                  }`}>
                                    {notification.title}
                                  </span>
                                  <span className="mt-0.5 block truncate text-[10px] leading-4 text-[#6b7355]">
                                    {notification.message}
                                  </span>
                                </span>
                                <span className="shrink-0 text-[10px] text-[#6b7355]">
                                  {formatNotificationTime(notification.createdAt)}
                                </span>
                              </span>
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <p className="p-4 text-sm text-neutral-600">
                      Belum ada notifikasi pesanan.
                    </p>
                  )}
                </section>
              </>
            )}
            <details className="group relative hidden sm:block">
              <summary
                aria-label={`Profil ${user?.email ?? ''}`}
                className="h-8 w-8 cursor-pointer list-none overflow-hidden rounded-full [&::-webkit-details-marker]:hidden lg:h-9 lg:w-9 xl:h-11 xl:w-11"
              >
                <img
                  src={user?.avatar ?? profileAvatar}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </summary>
              <div className="absolute right-0 top-full z-50 mt-3 w-56 rounded-xl border border-[#ede6d6] bg-white p-3 shadow-lg">
                <p className="truncate text-sm font-semibold text-neutral-800">{user?.name || (user?.role === 'admin' ? 'Admin' : 'Pelanggan')}</p>
                <p className="truncate text-xs text-neutral-600">{user?.email}</p>
                <Link to="/profile" className="mt-3 block rounded-lg px-3 py-2 text-sm font-semibold text-spring-green hover:bg-sage">
                  Profil saya
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mt-3 w-full rounded-lg bg-sage px-3 py-2 text-left text-sm font-semibold text-brand-green"
                >
                  Sign Out
                </button>
              </div>
            </details>
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="rounded-lg p-2 text-spring-green md:hidden"
              aria-label={isOpen ? COPY.closeMenu : COPY.openMenu}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
            >
              {isOpen ? '×' : '☰'}
            </button>
          </div>
        </nav>

        {isOpen && (
          <ul id="mobile-menu" className="border-t border-spring-green/20 bg-ivory px-4 py-2 md:hidden">
            {CUSTOMER_NAV_LINKS.map((link) => (
              <li key={link.label}>
                <Link to={link.to} onClick={closeMenu} className="block py-3 text-base font-bold text-spring-green">
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="py-3 text-sm text-neutral-600">{user?.email}</li>
            <li>
              <Link to="/profile" onClick={closeMenu} className="block py-3 text-base font-bold text-spring-green">
                Profil saya
              </Link>
            </li>
            <li>
              <button type="button" onClick={handleSignOut} className="block w-full py-3 text-left font-bold text-spring-green">
                Sign Out
              </button>
            </li>
          </ul>
        )}
      </header>
    )
  }

  return (
    <header className="sticky top-0 z-50 bg-ivory shadow-sm">
      <nav
        className="mx-auto flex h-24 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label={COPY.navLabel}
      >
        <Link to="/#home" onClick={closeMenu} className="shrink-0">
          <img
            src={logo}
            alt="by.ficlo Bouquet & Dekorasi"
            className="h-14 w-auto sm:h-[72px] lg:h-[80px]"
          />
        </Link>

        <ul className="hidden items-center gap-8 xl:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                {...getNavLinkProps(link)}
                className="text-base font-bold text-spring-green transition-colors hover:text-brand-green"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <LanguageToggle className="hidden xl:flex" />

          <Link
            to={isAuthenticated ? '/catalog' : '/signin'}
            state={isAuthenticated ? undefined : { from: '/catalog' }}
            onClick={closeMenu}
            className="inline-flex h-10 items-center rounded-xl bg-brand-gradient px-5 text-sm font-bold text-white transition hover:brightness-95 sm:text-base"
          >
            {COPY.orderNow}
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="rounded-lg p-2 text-spring-green xl:hidden"
            aria-label={isOpen ? COPY.closeMenu : COPY.openMenu}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
          >
            {isOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {isOpen && (
        <ul
          id="mobile-menu"
          className="border-t border-spring-green/20 bg-ivory px-4 py-2 xl:hidden"
        >
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                {...getNavLinkProps(link)}
                onClick={closeMenu}
                className="block py-3 text-base font-bold text-spring-green"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="py-3">
            <LanguageToggle showName className="flex" />
          </li>
        </ul>
      )}
    </header>
  )
}