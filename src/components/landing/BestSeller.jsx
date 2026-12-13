import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay } from 'swiper/modules'
import 'swiper/css'
import ProductCard from '../ui/ProductCard'
import { bestSellers } from '../../data/products'

const COPY = {
  title: 'Our Best Seller !',
  subtitle: 'Explore our most beloved floral arrangements, crafted to bring joy and beauty to every celebration.',
}

const MIN_SLIDES_FOR_LOOP = 8
const slides =
  bestSellers.length >= MIN_SLIDES_FOR_LOOP
    ? bestSellers
    : Array.from(
        { length: Math.ceil(MIN_SLIDES_FOR_LOOP / bestSellers.length) },
        () => bestSellers
      ).flat()

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const AUTOPLAY = prefersReducedMotion
  ? false
  : {
      delay: 1000,
      disableOnInteraction: false,
      pauseOnMouseEnter: true,
    }

export default function BestSeller() {

  return (
    <section
      id="best-seller"
      className="scroll-mt-24 bg-ivory px-4 py-2 sm:px-6 sm:py-6 lg:px-12"
    >
      <div className="mx-auto max-w-[1440px] bg-blush px-3 py-3 sm:px-8 sm:py-12 lg:px-12 lg:py-16">
        <div className="text-center">
          <h2 className="font-display text-[21px] font-bold italic leading-tight text-raspberry sm:text-5xl">
            {COPY.title}
          </h2>
          <p className="mx-auto mt-1 max-w-[290px] text-[8px] font-medium leading-tight text-brand-green sm:mt-4 sm:max-w-3xl sm:text-xl lg:text-2xl">
            {COPY.subtitle}
          </p>
        </div>

        <div className="mt-2 select-none sm:mt-4 lg:mt-8">
          <Swiper
            className="-mx-1.5! px-1.5! pt-2! pb-3! sm:-mx-3! sm:px-3! sm:pt-4! sm:pb-6!"
            modules={[Autoplay]}
            autoplay={AUTOPLAY}
            loop
            grabCursor
            speed={700}
            threshold={5}
            slidesPerView={3.15}
            spaceBetween={6}
            breakpoints={{
              640: { slidesPerView: 2.2, spaceBetween: 20 },
              1024: { slidesPerView: 3.2, spaceBetween: 24 },
            }}
          >
            {slides.map((product, index) => (
              <SwiperSlide key={`${product.id}-${index}`} className="h-auto!">
                <ProductCard product={product} compact />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  )
}