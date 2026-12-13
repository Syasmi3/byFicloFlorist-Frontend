import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import adminLogo from '../assets/admin/ec5a2.png'
import adminAvatar from '../assets/admin/8e1a4.png'
import searchIcon from '../assets/admin/9cbde.svg'
import notificationIcon from '../assets/admin/09b0d.svg'
import dashboardIcon from '../assets/admin/de333.svg'
import ordersIcon from '../assets/admin/efbd8.svg'
import productsIcon from '../assets/admin/c02dc.svg'
import inventoryIcon from '../assets/admin/2365f.svg'
import reportsIcon from '../assets/admin/53f3f.svg'
import settingsIcon from '../assets/admin/d8cf7.svg'
import logoutIcon from '../assets/admin/77ab8.svg'
import { useAuth } from '../context/AuthContext'
import { adminDashboardMock } from '../data/adminMock'

const mainNavigation = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: dashboardIcon },
  { label: 'Pesanan', to: '/admin/pesanan', icon: ordersIcon },
  { label: 'Produk', to: '/admin/produk', icon: productsIcon },
  { label: 'Inventaris', to: '/admin/inventaris', icon: inventoryIcon },
  { label: 'Laporan', to: '/admin/laporan', icon: reportsIcon },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [notificationsOpen, setNotificationsOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-ivory font-sans text-brand-green lg:flex">
      <aside className="min-w-0 bg-brand-green px-4 py-4 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-56 lg:shrink-0 lg:flex-col lg:justify-between lg:px-3 lg:py-5">
        <div>
          <Link to="/admin/dashboard" aria-label="Dashboard by.Ficlo" className="relative mb-5 flex h-[60px] w-[139px] items-center overflow-hidden lg:mb-8">
            <img
              src={adminLogo}
              alt="by.Ficlo Bouquet & Dekorasi"
              className="absolute left-[-15.36%] top-[-36.57%] h-[289.82%] w-[125.89%] max-w-none"
            />
          </Link>
          <p className="mb-2 px-3 text-xs font-bold tracking-wide text-white/75">MENU UTAMA</p>
          <nav aria-label="Menu admin">
            <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:flex lg:flex-col">
              {mainNavigation.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `flex min-h-10 min-w-0 items-center gap-2 rounded-xl px-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-sage text-brand-green'
                          : 'text-white hover:bg-white/10'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <img
                          src={item.icon}
                          alt=""
                          className={`h-5 w-5 shrink-0 object-contain ${isActive ? '' : 'brightness-0 invert'}`}
                        />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 lg:block">
          <div className="flex min-w-0 flex-1 items-center gap-2 lg:block">
            <p className="mb-2 hidden px-3 text-xs font-bold tracking-wide text-white/75 lg:block">PENGATURAN</p>
            <NavLink
              to="/admin/pengaturan"
              className={({ isActive }) =>
                `flex min-h-10 min-w-0 items-center gap-2 rounded-xl px-2.5 text-sm font-medium ${
                  isActive ? 'bg-sage text-brand-green' : 'text-white hover:bg-white/10'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <img
                    src={settingsIcon}
                    alt=""
                    className={`h-5 w-5 shrink-0 object-contain ${isActive ? '' : 'brightness-0 invert'}`}
                  />
                  <span className="truncate">Pengaturan</span>
                </>
              )}
            </NavLink>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-2.5 text-sm font-medium text-white hover:bg-white/10"
          >
            <img src={logoutIcon} alt="" className="h-5 w-5 brightness-0 invert" />
            Keluar
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="mx-auto max-w-[1180px]">
          <header className="flex min-h-11 items-center gap-3 sm:gap-4">
            <label className="flex h-11 min-w-0 flex-1 items-center gap-3 rounded-xl border border-moss bg-white px-3 sm:px-4">
              <img src={searchIcon} alt="" className="h-5 w-5 shrink-0" />
              <input
                type="search"
                aria-label="Cari pesanan atau produk"
                placeholder="Cari pesanan atau produk..."
                className="min-w-0 w-full flex-1 bg-transparent text-sm font-medium text-neutral-900 outline-none placeholder:text-neutral-400"
              />
            </label>
            <div className="relative">
              <button
                type="button"
                aria-label="Notifikasi"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((open) => !open)}
                className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-moss bg-white text-neutral-500 transition hover:bg-sage"
              >
                <img src={notificationIcon} alt="" className="h-5 w-5" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-raspberry" />
              </button>
              {notificationsOpen && (
                <section className="absolute right-0 top-12 z-20 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-moss bg-white shadow-lg">
                  <h2 className="border-b border-moss px-4 py-3 font-display font-bold italic text-raspberry">
                    Notifikasi
                  </h2>
                  <ul className="max-h-80 divide-y divide-moss overflow-y-auto">
                    {adminDashboardMock.notifications.slice(0, 3).map((notification) => (
                      <li key={notification.id} className="px-4 py-3">
                        <p className="text-sm font-bold text-brand-green">{notification.title}</p>
                        <p className="mt-1 text-xs text-neutral-600">{notification.detail}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <img src={adminAvatar} alt="" className="h-9 w-9 rounded-full object-cover sm:h-10 sm:w-10" />
              <div className="hidden leading-tight sm:block">
                <p className="font-display text-sm font-bold italic text-raspberry">by.Ficlo</p>
                <p className="max-w-40 truncate text-xs text-neutral-600">{user?.email ?? 'Admin'}</p>
              </div>
            </div>
          </header>
          <main className="mt-6 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
