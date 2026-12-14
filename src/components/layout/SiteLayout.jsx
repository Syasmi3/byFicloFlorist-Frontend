import { Outlet } from 'react-router-dom'
import AnnouncementBar from '../landing/AnnouncementBar'
import Navbar from '../landing/Navbar'

export default function SiteLayout() {
  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <Outlet />
    </>
  )
}