import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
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
import {
  formatTimeAgo,
  getAdminOrders,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/adminOrderService'

const mainNavigation = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: dashboardIcon },
  { label: 'Pesanan', to: '/admin/pesanan', icon: ordersIcon },
  { label: 'Produk', to: '/admin/produk', icon: productsIcon },
  { label: 'Inventaris', to: '/admin/inventaris', icon: inventoryIcon },
  { label: 'Laporan', to: '/admin/laporan', icon: reportsIcon },
]

const navClass = ({ isActive }) =>
  `flex min-h-12 min-w-0 items-center gap-3 rounded-2xl px-3 text-[17px] font-medium transition-colors ${
    isActive ? 'bg-[#F4F6EC] text-brand-green' : 'text-white hover:bg-white/10'
  }`

// Ikon notifikasi ditebak dari judul yang dibuat backend (services/notify.js).
function notificationStyle(title = '') {
  const t = title.toLowerCase()
  if (t.includes('bukti') || t.includes('bayar')) return { icon: '$', className: 'bg-sage text-spring-green' }
  if (t.includes('habis')) return { icon: '!', className: 'bg-blush text-raspberry' }
  if (t.includes('menipis') || t.includes('stok')) return { icon: '!', className: 'bg-[#FCEFD3] text-[#C08A1E]' }
  if (t.includes('kedaluwarsa') || t.includes('tolak') || t.includes('batal')) return { icon: '×', className: 'bg-blush text-raspberry' }
  return { icon: '+', className: 'bg-sage text-spring-green' }
}

function NotificationPanel({ items, unread, awaiting, onItem, onReadAll, onQueue }) {
  return (
    <section className="absolute right-0 top-14 z-30 w-[min(460px,calc(100vw-32px))] overflow-hidden rounded-3xl border border-[#F3E2E6] bg-white shadow-xl">
      <header className="flex items-center justify-between gap-3 px-6 py-4">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-2xl font-bold text-raspberry">Notifikasi</h2>
          {unread > 0 && (
            <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs font-semibold text-raspberry">{unread} baru</span>
          )}
        </div>
        {unread > 0 && (
          <button type="button" onClick={onReadAll} className="text-sm font-semibold text-spring-green hover:underline">
            Tandai semua dibaca
          </button>
        )}
      </header>
      <ul className="max-h-[420px] overflow-y-auto">
        {items.map((n) => {
          const style = notificationStyle(n.title)
          return (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => onItem(n)}
                className={`flex w-full items-start gap-4 px-6 py-4 text-left transition hover:bg-[#FBF3F5] ${n.read ? 'bg-white' : 'bg-[#FDF8F7]'}`}
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-bold ${style.className}`}>
                  {style.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-neutral-900">{n.title}</span>
                  <span className="mt-0.5 block text-sm text-neutral-600">{n.body}</span>
                  <span className="mt-0.5 block text-xs text-neutral-400">{formatTimeAgo(n.createdAt)}</span>
                </span>
                {!n.read && <span aria-label="Belum dibaca" className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-raspberry" />}
              </button>
            </li>
          )
        })}
        {items.length === 0 && <li className="px-6 py-8 text-center text-sm text-neutral-500">Belum ada notifikasi.</li>}
      </ul>
      <footer className="border-t border-[#F3E2E6] px-6 py-4 text-center">
        <button type="button" onClick={onQueue} className="font-semibold text-raspberry hover:underline">
          Lihat antrean verifikasi ({awaiting}) →
        </button>
      </footer>
    </section>
  )
}

export default function AdminLayout() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState({ items: [], unread: 0 })
  const [awaiting, setAwaiting] = useState(0)
  const [search, setSearch] = useState('')
  const panelRef = useRef(null)
  // Menu samping di layar HP: tersembunyi, dibuka lewat tombol hamburger (tidak berpengaruh di layar lebar).
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  const refreshNotifications = useCallback(async () => {
    try {
      const data = await getNotifications()
      setNotifications({ items: data?.items ?? [], unread: data?.unread ?? 0 })
    } catch {
      /* lonceng tetap bisa dipakai walau gagal memuat */
    }
  }, [])

  // Muat saat halaman dibuka lalu cek tiap 60 detik (bukti bayar baru, stok menipis, dsb).
  useEffect(() => {
    refreshNotifications()
    const timer = window.setInterval(refreshNotifications, 60000)
    return () => window.clearInterval(timer)
  }, [refreshNotifications])

  useEffect(() => {
    if (!notificationsOpen) return undefined
    getAdminOrders({ status: 'awaiting_verification', limit: 1 })
      .then((data) => setAwaiting(data.counts?.awaiting_verification ?? data.total ?? 0))
      .catch(() => {})
    const onClick = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) setNotificationsOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [notificationsOpen])

  async function openNotification(n) {
    setNotificationsOpen(false)
    if (!n.read) {
      setNotifications((current) => ({
        items: current.items.map((item) => (item.id === n.id ? { ...item, read: true } : item)),
        unread: Math.max(0, current.unread - 1),
      }))
      markNotificationRead(n.id).catch(() => {})
    }
    if (n.orderId) navigate(`/admin/pesanan/${n.orderId}`)
    else if (/stok/i.test(n.title)) navigate('/admin/produk')
  }

  async function readAll() {
    setNotifications((current) => ({ items: current.items.map((item) => ({ ...item, read: true })), unread: 0 }))
    markAllNotificationsRead().catch(() => refreshNotifications())
  }

  function submitSearch(event) {
    event.preventDefault()
    const q = search.trim()
    // Di halaman Produk/Inventaris kotak cari mencari produk; selain itu mencari pesanan.
    if (pathname.startsWith('/admin/produk')) navigate(`/admin/produk${q ? `?q=${encodeURIComponent(q)}` : ''}`)
    else if (pathname.startsWith('/admin/inventaris')) navigate(`/admin/inventaris${q ? `?q=${encodeURIComponent(q)}` : ''}`)
    else navigate(q ? `/admin/pesanan?q=${encodeURIComponent(q)}` : '/admin/pesanan')
  }

  function handleLogout() {
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#FCF6F3] font-sans text-brand-green lg:flex">
      {menuOpen && <div aria-hidden="true" onClick={closeMenu} className="fixed inset-0 z-40 bg-black/40 lg:hidden" />}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-64 max-w-[85vw] min-w-0 flex-col justify-between overflow-y-auto bg-[#626B45] px-4 py-4 text-white transition-transform duration-200 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:sticky lg:top-0 lg:z-auto lg:flex lg:h-screen lg:w-60 lg:max-w-none lg:shrink-0 lg:translate-x-0 lg:flex-col lg:justify-between lg:overflow-visible lg:px-4 lg:py-6`}
      >
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={closeMenu}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10 lg:hidden"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <div>
          <Link to="/admin/dashboard" onClick={closeMenu} aria-label="Dashboard by.Ficlo" className="relative mb-5 flex h-[60px] w-[150px] items-center overflow-hidden lg:mb-8">
            <img src={adminLogo} alt="by.Ficlo Bouquet & Dekorasi" className="absolute left-[-15.36%] top-[-36.57%] h-[289.82%] w-[125.89%] max-w-none" />
          </Link>
          <p className="mb-3 px-3 text-sm font-bold tracking-wide text-white">MENU UTAMA</p>
          <nav aria-label="Menu admin">
            <ul className="grid grid-cols-1 gap-1 lg:flex lg:flex-col lg:gap-2">
              {mainNavigation.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} className={navClass} onClick={closeMenu}>
                    {({ isActive }) => (
                      <>
                        <img src={item.icon} alt="" className={`h-6 w-6 shrink-0 object-contain ${isActive ? '' : 'brightness-0 invert'}`} />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-4 flex flex-col gap-1 lg:block">
          <div className="flex min-w-0 flex-col gap-1 lg:block">
            <p className="mb-3 hidden px-3 text-sm font-bold tracking-wide text-white lg:block">PENGATURAN</p>
            <NavLink to="/admin/pengaturan" className={navClass} onClick={closeMenu}>
              {({ isActive }) => (
                <>
                  <img src={settingsIcon} alt="" className={`h-6 w-6 shrink-0 object-contain ${isActive ? '' : 'brightness-0 invert'}`} />
                  <span className="truncate">Pengaturan</span>
                </>
              )}
            </NavLink>
            <NavLink to="/admin/profil" className={navClass} onClick={closeMenu}>
              {({ isActive }) => (
                <>
                  {user?.avatar ? (
                    <img src={user.avatar} alt="" className="h-6 w-6 shrink-0 rounded-full object-cover" />
                  ) : (
                    <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-6 w-6 shrink-0 ${isActive ? 'text-raspberry' : 'text-white'}`} fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" strokeLinecap="round" />
                    </svg>
                  )}
                  <span className="truncate">Profil Saya</span>
                </>
              )}
            </NavLink>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-12 shrink-0 items-center gap-3 rounded-2xl px-3 text-[17px] font-medium text-white hover:bg-white/10 lg:mt-2 lg:w-full"
          >
            <img src={logoutIcon} alt="" className="h-6 w-6 brightness-0 invert" />
            Keluar
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="mx-auto max-w-[1240px]">
          <header className="flex min-h-14 items-center gap-3 sm:gap-6">
            <button
              type="button"
              aria-label="Buka menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#F3E2E6] bg-white text-brand-green shadow-sm lg:hidden"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
            <form onSubmit={submitSearch} className="min-w-0 flex-1" role="search">
              <label className="flex h-14 items-center gap-4 rounded-full border border-[#F3E2E6] bg-white px-5 shadow-sm">
                <img src={searchIcon} alt="" className="h-5 w-5 shrink-0 opacity-60" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Cari pesanan atau produk"
                  placeholder="Cari pesanan atau produk..."
                  className="w-full min-w-0 flex-1 bg-transparent text-base text-neutral-900 outline-none placeholder:text-neutral-400"
                />
              </label>
            </form>
            <div className="relative" ref={panelRef}>
              <button
                type="button"
                aria-label={`Notifikasi${notifications.unread ? `, ${notifications.unread} belum dibaca` : ''}`}
                aria-expanded={notificationsOpen}
                onClick={() => {
                  setNotificationsOpen((open) => !open)
                  refreshNotifications()
                }}
                className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition hover:bg-white"
              >
                <img src={notificationIcon} alt="" className="h-7 w-7 opacity-70" />
                {notifications.unread > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-raspberry ring-2 ring-[#FCF6F3]" />
                )}
              </button>
              {notificationsOpen && (
                <NotificationPanel
                  items={notifications.items}
                  unread={notifications.unread}
                  awaiting={awaiting}
                  onItem={openNotification}
                  onReadAll={readAll}
                  onQueue={() => {
                    setNotificationsOpen(false)
                    navigate('/admin/pesanan?status=awaiting_verification')
                  }}
                />
              )}
            </div>
            <Link to="/admin/profil" title="Ubah profil admin" className="flex shrink-0 items-center gap-3 rounded-full pr-2 transition hover:bg-white">
              <img src={user?.avatar || adminAvatar} alt="Profil admin" className="h-12 w-12 rounded-full object-cover sm:h-14 sm:w-14" />
              <div className="hidden leading-tight sm:block">
                <p className="font-display text-lg font-bold italic text-raspberry">by.Ficlo</p>
                <p className="max-w-36 truncate text-sm text-neutral-800">{user?.name || 'Admin'}</p>
              </div>
            </Link>
          </header>
          <main className="mt-6 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
