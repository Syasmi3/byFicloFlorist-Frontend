import { formatRupiah } from '../../utils/format'
import { CATALOG_CATEGORIES } from '../../data/catalog'
import { FEATURES } from '../../config/features'
import { Link } from 'react-router-dom'
import { useCart } from '../../context/useCart'

const categoryLabel = (key) =>
  CATALOG_CATEGORIES.find((item) => item.key === key)?.label ?? ''

export default function CatalogProductCard({ product }) {
  const { addItem } = useCart()
  const soldOut = product.stock <= 0

  return (
    <article
      className={`flex h-full flex-col rounded-[10px] border border-[#f0cfd7] bg-white p-2.5 transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-3 ${
        soldOut ? 'opacity-80' : ''
      }`}
    >
      <Link to={`/catalog/${product.id}`} className="relative block">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          draggable="false"
          className={`aspect-[4/3] w-full rounded-md object-cover ${soldOut ? 'grayscale' : ''}`}
        />
        {product.bestSeller && !soldOut && (
          <span className="absolute left-1.5 top-1.5 rounded-md bg-raspberry px-2 py-0.5 text-[9px] font-bold text-white">
            Best Seller
          </span>
        )}
        {soldOut && (
          <span className="absolute inset-x-1.5 bottom-1.5 rounded-md bg-neutral-800/85 px-2 py-1 text-center text-[10px] font-bold text-white">
            Stok habis
          </span>
        )}
      </Link>

      <p className="mt-2 text-[10px] text-[#6b7355]">{categoryLabel(product.category)}</p>
      <Link
        to={`/catalog/${product.id}`}
        className="mt-0.5 line-clamp-2 min-h-9 font-display text-xs font-bold italic leading-4 text-[#2e3222] hover:text-raspberry sm:text-sm"
      >
        {product.name}
      </Link>
      {product.ingredients && (
        <p className="mt-1 line-clamp-1 text-[10px] text-neutral-500">
          {product.ingredients}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between pt-3">
        <p className="text-xs font-bold text-[#2e3222]">{formatRupiah(product.price)}</p>
        {FEATURES.quickAdd && (
          <button
            type="button"
            disabled={soldOut}
            onClick={() => addItem(product)}
            aria-label={`Tambah ${product.name} ke keranjang`}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-[#f3d3da] text-sm font-bold text-raspberry transition hover:bg-[#e8a5af] disabled:cursor-not-allowed disabled:opacity-40"
          >
            +
          </button>
        )}
      </div>
    </article>
  )
}