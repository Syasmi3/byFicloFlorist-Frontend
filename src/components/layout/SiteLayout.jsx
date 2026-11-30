import { Outlet } from 'react-router-dom'
import AnnouncementBar from '../landing/AnnouncementBar'
import Navbar from '../landing/Navbar'
import Footer from '../landing/Footer'

export default function SiteLayout() {
  return (
    <>
      <AnnouncementBar />
      <Navbar />
      <Outlet />
      <Footer />
    </>
  )
}