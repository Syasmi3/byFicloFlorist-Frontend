import heroImage from '../../assets/heroo.jpg'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const COPY = {
  welcome: 'Welcome To',
  estd: 'Estd.',
  description: 'Specializing in artificial & fresh floral arrangements, personalized graduation bouquets, and custom gifting crafted with heart in Depok',
  order: 'Order Now',
}

export default function Hero() {
  const { isAuthenticated } = useAuth()
  return (
    <section
      id="home"
      className="scroll-mt-24 bg-ivory px-4 pt-1 sm:px-6 sm:pt-4 lg:px-12"
    >
      <div className="relative mx-auto flex min-h-[180px] max-w-[1440px] items-center justify-center overflow-hidden sm:min-h-[420px] lg:min-h-[600px]">
        <img
          src={heroImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/30" aria-hidden="true" />

        <div className="relative z-10 flex flex-col items-center px-3 py-4 text-center text-white sm:px-6 sm:py-16">
          <p className="font-display text-[10px] italic sm:text-2xl lg:text-3xl">
            {COPY.welcome}
          </p>

          <div className="mt-1 flex items-center gap-5 sm:mt-6 sm:gap-12 lg:gap-24">
            <span className="font-display text-[9px] italic sm:text-2xl lg:text-3xl">
              {COPY.estd}
            </span>
            <span className="flex h-4 w-4 items-center justify-center rounded-full border border-white font-display text-[6px] italic sm:h-14 sm:w-14 sm:text-base lg:h-[60px] lg:w-[60px] lg:text-xl">
              BF
            </span>
            <span className="font-display text-[9px] italic sm:text-2xl lg:text-3xl">
              2021
            </span>
          </div>

          <h1 translate="no" className="mt-1 font-display text-[29px] font-bold italic leading-none sm:mt-4 sm:text-7xl lg:text-[80px]">
            by.ficlo
          </h1>

          <p className="mt-1 font-display text-[11px] italic sm:mt-4 sm:text-3xl lg:text-4xl">
            FLORIST & BOUQUET DEPOK
          </p>

          <p className="mt-2 max-w-[240px] text-[7px] font-medium leading-tight sm:mt-6 sm:max-w-4xl sm:text-base lg:text-xl">
            {COPY.description}
          </p>

          <Link
            to={isAuthenticated ? '/catalog' : '/signin'}
            state={isAuthenticated ? undefined : { from: '/catalog' }}
            className="mt-2 inline-flex h-5 items-center rounded-md bg-brand-gradient px-4 text-[7px] font-bold text-white transition hover:brightness-95 sm:mt-8 sm:h-12 sm:rounded-xl sm:px-10 sm:text-base lg:text-lg"
          >
            {COPY.order}
          </Link>
        </div>
      </div>
    </section>
  )
}