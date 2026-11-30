import { Link } from 'react-router-dom'
import AnnouncementBar from '../components/landing/AnnouncementBar'

export default function NotFoundPage() {
  return (
    <>
      <AnnouncementBar />
      <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-5xl font-bold italic text-raspberry">
          Page not found
        </h1>
        <p className="mt-4 text-base font-medium text-brand-green">
          The page you are looking for does not exist or has moved.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex h-12 items-center rounded-xl bg-brand-gradient px-10 text-base font-bold text-white transition hover:brightness-95"
        >
          Back Home
        </Link>
      </main>
    </>
  )
}