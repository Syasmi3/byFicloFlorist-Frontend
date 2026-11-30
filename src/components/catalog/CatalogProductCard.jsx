import { formatRupiah } from '../../utils/format'
import { CATALOG_CATEGORIES } from '../../data/catalog'
import { FEATURES } from '../../config/features'

const categoryLabel = (key) =>
  CATALOG_CATEGORIES.find((item) => item.key === key)?.label ?? ''

export default function CatalogProductCard({ product }) {
  const soldOut = product.stock <= 0

  return (
    <article
      className={`flex h-full flex-col rounded-xl border-2 border-[#E8A5AF] bg-white p-2.5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-raspberry/20 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-3 ${
        soldOut ? 'opacity-80' : ''
      }`}
    >
      <div className="relative">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          draggable="false"
          className={`aspect-square w-full rounded-lg object-cover ${soldOut ? 'grayscale' : ''}`}
        />
        {product.bestSeller && !soldOut && (
          <span className="absolute left-2 top-2 rounded-md bg-raspberry px-2 py-0.5 text-[10px] font-bold text-white">
            Best Seller
          </span>
        )}
        {soldOut && (
          <span className="absolute inset-x-2 bottom-2 rounded-md bg-neutral-800/85 px-2 py-1 text-center text-xs font-bold text-white">
            Out of Stock
          </span>
        )}
      </div>

      <p className="mt-3 text-[11px] font-medium text-neutral-700">
        {categoryLabel(product.category)}
      </p>
      <h3 className="mt-1 font-display text-base font-bold italic text-neutral-900">
        {product.name}
      </h3>
      {product.ingredients && (
        <p className="mt-1.5 text-xs font-medium text-neutral-500">{product.ingredients}</p>
      )}

      <div className="mt-auto flex items-center justify-between pt-3">
        <p className="text-sm font-bold text-neutral-900">{formatRupiah(product.price)}</p>
        {FEATURES.quickAdd && (
          <button
            type="button"
            disabled={soldOut}
            aria-label={`Order ${product.name}`}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-[#F7C8D4] text-raspberry transition hover:bg-[#E8A5AF] disabled:cursor-not-allowed disabled:opacity-40"
          >
            +
          </button>
        )}
      </div>
    </article>
  )
}