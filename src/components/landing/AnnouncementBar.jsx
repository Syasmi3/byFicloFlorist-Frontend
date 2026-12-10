import { useAuth } from '../../context/AuthContext'

export default function AnnouncementBar() {
  const { isAuthenticated } = useAuth()

  return (
    <div className={`bg-brand-green px-4 text-center font-bold uppercase text-white ${
      isAuthenticated
        ? 'flex h-7 items-center justify-center text-[10px] lg:h-8 lg:text-xs xl:h-[39px] xl:text-base'
        : 'py-4 text-xs sm:text-sm lg:text-base'
    }`}>
      🌸 Same-day delivery for Jakarta & surrounding areas | Order by 14:00 WIB 🌸
    </div>
  )
}