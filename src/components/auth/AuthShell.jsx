import { Link } from 'react-router-dom'
import AnnouncementBar from '../landing/AnnouncementBar'
import logo from '../../assets/logo.png'
import signupFrame from '../../assets/sign/signup.png'
import signinFrame from '../../assets/sign/signin.png'

const FRAMES = { signup: signupFrame, signin: signinFrame }

export default function AuthShell({ frame = 'signup', title, subtitle, icon, children }) {
  return (
    <>
      <AnnouncementBar />
      <main className="bg-ivory px-4 py-6 sm:px-6 lg:px-12 lg:py-8">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
          <div className="hidden lg:block">
            <img
              src={FRAMES[frame]}
              alt="Customer holding a by.Ficlo bouquet"
              className="mx-auto h-auto w-full max-w-[560px]"
            />
          </div>

          <section className="mx-auto w-full max-w-xl rounded-3xl bg-white/70 px-5 py-8 shadow-sm sm:px-10 sm:py-10 lg:py-12">
            <div className="flex items-center justify-between">
              <Link to="/" aria-label="by.ficlo home">
                <img src={logo} alt="by.ficlo Bouquet & Dekorasi" className="h-12 w-auto sm:h-14" />
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-1 text-sm font-bold text-spring-green transition-colors hover:text-brand-green"
              >
                <span aria-hidden="true">←</span> Back Home
              </Link>
            </div>

            <div className="mt-8 lg:mt-10">
              {icon}
              <h1 className="font-display text-3xl font-bold italic text-raspberry sm:text-4xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-2 text-sm font-semibold text-spring-green sm:text-base">
                  {subtitle}
                </p>
              )}
              <div className="mt-5">{children}</div>
            </div>
          </section>
        </div>
      </main>
    </>
  )
}