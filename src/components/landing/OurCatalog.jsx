import { useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../ui/ProductCard'
import { CATALOG_CATEGORIES, catalogProducts } from '../../data/catalog'

const COUNT = 6

const COPY = {
  title: 'Our Catalog',
  subtitle: 'Browse through our full collection of floral bouquets, bloom boxes, and custom floral arrangements.',
  filterLabel: 'Filter products by category',
  empty: 'No products in this category yet.',
  showAll: 'All Catalog',
}

export default function OurCatalog() {
  const [category, setCategory] = useState('all')

  const filtered =
    category === 'all'
      ? catalogProducts
      : catalogProducts.filter((product) => product.category === category)
  const visible = filtered.slice(0, COUNT)
  const handleCategory = (key) => setCategory(key)
  const catalogLink =
    category === 'all' ? '/catalog' : `/catalog?category=${category}`

  return (
    <section
      id="catalog"
      className="scroll-mt-24 bg-ivory px-4 py-2 sm:px-6 sm:py-6 lg:px-12"
    >
      <div className="mx-auto max-w-[1440px] bg-moss px-3 py-3 sm:px-8 sm:py-12 lg:px-12 lg:py-16">
        <div className="text-center">
          <h2 className="font-display text-[21px] font-bold italic leading-tight text-raspberry sm:text-5xl">
            {COPY.title}
          </h2>
          <p className="mx-auto mt-1 max-w-[290px] text-[8px] font-medium leading-tight text-brand-green sm:mt-4 sm:max-w-3xl sm:text-xl lg:text-2xl">
            {COPY.subtitle}
          </p>
        </div>

        <div
          className="mt-2 flex flex-wrap justify-center gap-1 sm:mt-6 sm:gap-3"
          role="group"
          aria-label={COPY.filterLabel}
        >
          {CATALOG_CATEGORIES.map((item) => {
            const active = item.key === category
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={active}
                onClick={() => handleCategory(item.key)}
                className={`rounded-full px-2 py-1 text-[7px] font-semibold transition sm:px-5 sm:py-2 sm:text-base ${
                  active
                    ? 'bg-[#626B45] text-white'
                    : 'bg-white text-spring-green hover:bg-ivory'
                }`}
              >
                {item.key === 'all' ? 'Semua' : item.label}
              </button>
            )
          })}
        </div>

        {visible.length > 0 ? (
          <ul className="mt-3 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-4 lg:mt-10 lg:gap-6">
            {visible.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} compact />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-center text-xs font-medium text-brand-green sm:mt-10 sm:text-base">
            {COPY.empty}
          </p>
        )}

        <div className="mt-3 flex justify-center sm:mt-8">
          <Link
            to={catalogLink}
            className="inline-flex h-6 items-center rounded-md bg-brand-gradient px-4 text-[7px] font-bold text-white transition hover:brightness-95 sm:h-12 sm:rounded-xl sm:px-10 sm:text-base"
          >
            {COPY.showAll}
          </Link>
        </div>
      </div>
    </section>
  )
}