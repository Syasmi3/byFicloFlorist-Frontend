import { useAuth } from '../../context/AuthContext'

export default function AnnouncementBar() {
  const { isAuthenticated } = useAuth()

  return (
    <div className={`bg-brand-green px-4 text-center font-bold uppercase text-white ${
      isAuthenticated ? 'flex h-8 items-center justify-center text-[10px] sm:text-xs' : 'py-4 text-xs sm:text-sm lg:text-base'
    }`}>
      🌸 Same-day delivery for Jakarta & surrounding areas | Order by 14:00 WIB 🌸
    </div>
  )
}