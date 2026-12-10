import { useState } from 'react'
import { formatRupiah } from '../../utils/format'
import { CATALOG_CATEGORIES } from '../../data/catalog'
import { FEATURES } from '../../config/features'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/useCart'

const categoryLabel = (key) =>
  ({
    'hand-bouquet': 'Bouquets',
    'bloom-box': 'Bloom Box',
    'vase-arrangement': 'Vase Arrangement',
  })[key] ?? CATALOG_CATEGORIES.find((item) => item.key === key)?.label ?? ''

export default function CatalogProductCard({ product }) {
  const { addItem } = useCart()
  const [isFavorite, setIsFavorite] = useState(false)
  const soldOut = product.stock <= 0

  return (
    <article
      className={`flex h-full min-h-[212px] flex-col rounded-lg border border-[#f0cfd7] bg-white p-[11px] transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
        soldOut ? 'opacity-80' : ''
      }`}
    >
      <div className="relative">
        <Link to={`/catalog/${product.id}`} className="block">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            draggable="false"
            className={`aspect-[6/5] w-full rounded-md object-cover ${soldOut ? 'grayscale' : ''}`}
          />
          {product.bestSeller && !soldOut && (
            <span className="absolute left-1 top-1 rounded bg-raspberry px-1.5 py-0.5 text-[8px] font-bold text-white">
              Best Seller
            </span>
          )}
          {soldOut && (
            <span className="absolute inset-x-1 bottom-1 rounded-md bg-neutral-800/85 px-2 py-1 text-center text-[9px] font-bold text-white">
              Stok habis
            </span>
          )}
        </Link>
        <button
          type="button"
          aria-label={`${isFavorite ? 'Hapus' : 'Tambah'} ${product.name} ${isFavorite ? 'dari' : 'ke'} favorit`}
          aria-pressed={isFavorite}
          onClick={() => setIsFavorite((favorite) => !favorite)}
          className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#f3d3da] text-raspberry"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-2.5 w-2.5"
            fill={isFavorite ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
          </svg>
        </button>
      </div>

      <p className="mt-1.5 text-[9px] text-[#6b7355]">{categoryLabel(product.category)}</p>
      <Link
        to={`/catalog/${product.id}`}
        className="mt-0.5 line-clamp-1 font-display text-[11px] font-bold italic leading-4 text-[#2e3222] hover:text-raspberry"
      >
        {product.name}
      </Link>
      {product.ingredients && (
        <p className="mt-0.5 line-clamp-1 text-[9px] text-neutral-500">
          {product.ingredients}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between pt-2">
        <p className="text-[11px] font-bold text-[#2e3222]">{formatRupiah(product.price)}</p>
        {FEATURES.quickAdd && (
          <button
            type="button"
            disabled={soldOut}
            onClick={() => addItem(product)}
            aria-label={`Tambah ${product.name} ke keranjang`}
            className="flex h-4 w-4 items-center justify-center rounded-full bg-[#f3d3da] text-[10px] font-bold leading-none text-raspberry transition hover:bg-[#e8a5af] disabled:cursor-not-allowed disabled:opacity-40"
          >
            +
          </button>
        )}
      </div>
    </article>
  )
}