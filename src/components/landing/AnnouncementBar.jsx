import { useAuth } from '../../context/AuthContext'
import { useLocation } from 'react-router-dom'

export default function AnnouncementBar() {
  const { isAuthenticated } = useAuth()
  const { pathname } = useLocation()
  const isLandingPage = pathname === '/' && !isAuthenticated

  return (
    <div className={`bg-brand-green px-4 text-center font-bold uppercase text-white ${
      isAuthenticated
        ? 'flex h-7 items-center justify-center text-[10px] lg:h-8 lg:text-xs xl:h-[39px] xl:text-base'
        : isLandingPage
          ? 'py-1 text-[6px] leading-none sm:py-4 sm:text-sm lg:text-base'
        : 'py-4 text-xs sm:text-sm lg:text-base'
    }`}>
      🌸 Same-day delivery for Jakarta & surrounding areas | Order by 14:00 WIB 🌸
    </div>
  )
}