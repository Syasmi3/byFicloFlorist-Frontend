import { useEffect, useState } from 'react'
import { formatRupiah } from '../../utils/format'
import { CATALOG_CATEGORIES } from '../../data/catalog'
import { FEATURES } from '../../config/features'
import { useCart } from '../../context/useCart'

function isTrueFlag(value) {
  return value === true || value === 1 || value === 'true' || value === '1'
}

function getProductRating(product) {
  const ratingObj =
    product.rating && typeof product.rating === 'object' ? product.rating : null
  const raw =
    ratingObj?.average ??
    ratingObj?.avg ??
    (typeof product.rating === 'number' || typeof product.rating === 'string'
      ? product.rating
      : null) ??
    product.ratingAverage ??
    product.averageRating ??
    product.ratingAvg ??
    product.reviewsSummary?.average
  const numeric = Number(raw)
  if (!Number.isFinite(numeric) || numeric <= 0) return null
  if (ratingObj && ratingObj.count != null && Number(ratingObj.count) <= 0) return null
  return numeric.toFixed(1).replace(/\.0$/, '')
}

const EXTRA_CATEGORY_LABELS = {
  'graduation-bouquet': 'Buket Wisuda',
}

const categoryLabel = (key) =>
  EXTRA_CATEGORY_LABELS[key] ??
  CATALOG_CATEGORIES.find((item) => item.key === key)?.label ??
  'Bouquets'

export default function CatalogProductCard({ product }) {
  const { addItem } = useCart()
  const [isFavorite, setIsFavorite] = useState(Boolean(product.wishlisted))
  const [added, setAdded] = useState(false)
  const soldOut = product.stock <= 0
  const isBestSeller =
    isTrueFlag(product.bestSeller) ||
    isTrueFlag(product.isBestSeller) ||
    isTrueFlag(product.best_seller)
  const descriptionText = product.ingredients || product.description || ''

  useEffect(() => {
    if (!added) return undefined
    const timer = window.setTimeout(() => setAdded(false), 1200)
    return () => window.clearTimeout(timer)
  }, [added])

  const ratingValue = getProductRating(product) ?? '4.9'

  const handleToggleFavorite = (event) => {
    event.preventDefault()
    event.stopPropagation()
    setIsFavorite((current) => !current)
  }

  const handleQuickAdd = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (soldOut) return
    const ok = addItem({ ...product, productId: product.id }, 1)
    if (ok) setAdded(true)
  }

  return (
    <article
      className={`flex h-full flex-col rounded-2xl border border-[#ECAAB8] bg-white p-3 shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-raspberry/15 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
        soldOut ? 'opacity-80' : ''
      }`}
    >
      <div className="relative overflow-hidden rounded-xl bg-[#f5f7ea]">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          draggable="false"
          className={`aspect-square w-full object-cover ${soldOut ? 'grayscale' : ''}`}
        />
        {isBestSeller && !soldOut && (
          <span className="absolute left-2 top-2 rounded-md bg-[#B3405B]/80 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-[2px]">
            Best Seller
          </span>
        )}
        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={isFavorite ? `Hapus ${product.name} dari favorit` : `Tambah ${product.name} ke favorit`}
          aria-pressed={isFavorite}
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#C73A63] shadow-xs transition hover:scale-105"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-3.5 w-3.5"
            fill={isFavorite ? '#C73A63' : '#F4BAC7'}
            stroke="#C73A63"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
          </svg>
        </button>
        {soldOut && (
          <span className="absolute inset-x-2.5 bottom-2.5 rounded-md bg-neutral-800/85 px-2 py-1 text-center text-xs font-bold text-white">
            Stok Habis
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-[11px] leading-4">
        <p className="truncate font-medium text-[#8a8580]">
          {categoryLabel(product.category)}
        </p>
        {ratingValue && (
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#2e3222]">
            <svg
              viewBox="0 0 20 20"
              className="h-3.5 w-3.5 text-[#F2B949]"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 0 0 .95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.367 2.447a1 1 0 0 0-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.367-2.447a1 1 0 0 0-1.175 0l-3.367 2.447c-.784.57-1.838-.197-1.539-1.118l1.286-3.957a1 1 0 0 0-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 0 0 .95-.69l1.286-3.957Z" />
            </svg>
            {ratingValue}
          </span>
        )}
      </div>

      <h3 className="mt-1 line-clamp-1 font-display text-[15px] font-bold italic leading-snug text-[#2e3222]">
        {product.name}
      </h3>
      {descriptionText && (
        <p className="mt-0.5 line-clamp-1 text-[11px] font-normal leading-4 text-[#8a8580]">
          {descriptionText}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between pt-3">
        <p className="text-[15px] font-bold text-[#2e3222]">{formatRupiah(product.price)}</p>
        {FEATURES.quickAdd && (
          <button
            type="button"
            disabled={soldOut}
            onClick={handleQuickAdd}
            aria-label={added ? `${product.name} ditambahkan ke keranjang` : `Tambah ${product.name} ke keranjang`}
            title={soldOut ? 'Stok habis' : 'Tambah ke keranjang'}
            className={`flex h-7 w-7 items-center justify-center rounded-lg text-base font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
              added
                ? 'bg-[#4A5034] text-white'
                : 'bg-[#FADCE3] text-[#B3405B] hover:bg-[#F4C4D0]'
            }`}
          >
            {added ? '✓' : '+'}
          </button>
        )}
      </div>
    </article>
  )
}
