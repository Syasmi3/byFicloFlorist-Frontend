import { Link } from 'react-router-dom'
import { bestSellers } from '../../data/products'

const HERO_CODES = ['023', '009', '003', '010', '019']
const TILTS = ['-rotate-3', 'rotate-2', '-rotate-1', 'rotate-3', '-rotate-2']

const heroPhotos = HERO_CODES.map((code) => bestSellers.find((p) => p.id === code)).filter(Boolean)
const photos = heroPhotos.length === 5 ? heroPhotos : bestSellers.slice(0, 5)

export default function CatalogHero() {
  return (
    <section className="px-4 pt-6 sm:px-6 lg:px-12">
      <div className="mx-auto max-w-[1440px] text-center">
        <nav aria-label="Breadcrumb" className="text-xs font-medium text-neutral-900 sm:text-sm">
          <Link to="/" className="hover:underline">Home</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">Our Catalog</span>
        </nav>

        <h1 className="mt-2 font-display text-5xl font-bold italic leading-tight text-raspberry sm:text-6xl lg:text-7xl">
          Flowers That <br className="hidden sm:block" />
          Speak For You
        </h1>
        <p className="mx-auto mt-4 max-w-3xl text-sm font-medium text-neutral-800 sm:text-lg lg:text-xl">
          We craft graduation bouquets, table bouquets, and special floral gifts with great care in
          Kelapa Dua, Depok. Ready for prompt, direct delivery.
        </p>

        <div className="relative mt-8 lg:mt-10">
          <ul className="flex items-end justify-center gap-1 sm:gap-2 lg:gap-3">
            {photos.map((photo, index) => (
              <li
                key={photo.id}
                className={`w-1/5 max-w-[260px] shrink-0 ${index > 2 ? 'hidden sm:block' : ''} ${TILTS[index]}`}
              >
                <img
                  src={photo.image}
                  alt=""
                  loading="lazy"
                  className="aspect-[3/4] w-full border-2 border-leaf object-cover"
                />
              </li>
            ))}
          </ul>

          {/* pita BY.FICLO */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 overflow-hidden whitespace-nowrap bg-[#E8A5AF] py-1.5 font-display text-sm font-bold italic text-white sm:text-base"
          >
            {Array.from({ length: 24 }, (_, i) => (
              <span key={i} className="mr-6 inline-block">
                BY.FICLO
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}