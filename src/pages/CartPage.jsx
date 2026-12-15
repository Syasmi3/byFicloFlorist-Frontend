import { Link } from 'react-router-dom'
import cartArrowIcon from '../assets/customer-cart/cart-arrow.svg'
import cartMinusIcon from '../assets/customer-cart/cart-minus.svg'
import cartPlusIcon from '../assets/customer-cart/cart-plus.svg'
import cartTrashIcon from '../assets/customer-cart/cart-trash.svg'
import checkoutArrowIcon from '../assets/customer-home/hero-arrow-right.svg'
import { useCart } from '../context/useCart'
import { formatRupiah } from '../utils/format'

const categoryLabel = (category) =>
  ({
    'hand-bouquet': 'Hand Bouquet',
    'bloom-box': 'Bloom Box',
    'vase-arrangement': 'Rangkaian Vas',
  })[category] ?? 'Rangkaian Bunga'

function productOptionLabel(product) {
  const option = product.size ?? product.variant
  const size = typeof option === 'string' && option.trim() ? option.trim() : categoryLabel(product.category)
  return typeof product.color === 'string' && product.color ? `${size} · ${product.color}` : size
}

export default function CartPage() {
  const { cartItems, itemCount, subtotal, updateQuantity, removeItem } = useCart()
  const unavailableItems = cartItems.filter(({ product }) => product.stock <= 0)

  return (
    <main className="min-h-[55vh] bg-ivory">
      <div className="mx-auto w-full max-w-[1164px] px-4 pb-3 pt-0 sm:px-6 md:px-[4.5vw] xl:px-0">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold italic leading-none text-[#454d31]">
              Keranjang Saya
            </h1>
            <span className="inline-flex min-h-7 items-center rounded-full bg-[#f9ecef] px-3 text-xs font-medium text-[#8e3048]">
              {itemCount} item
            </span>
          </div>
          <Link
            to="#cart-items"
            className="inline-flex items-center gap-1.5 text-base font-medium text-[#b3405b] hover:underline"
          >
            Buka keranjang
            <img src={cartArrowIcon} alt="" aria-hidden="true" className="h-[18px] w-[18px]" />
          </Link>
        </header>

        {cartItems.length === 0 ? (
          <section
            id="cart-items"
            className="mt-4 rounded-[20px] border border-[#ede6d6] bg-white px-5 py-14 text-center sm:py-16"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush text-raspberry">
              <svg
                className="h-7 w-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.6}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l2.2 11.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 8H6" />
                <circle cx="10" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
            </div>
            <h2 className="mt-5 font-figma-display text-2xl italic text-brand-green sm:text-3xl">
              Keranjangmu masih kosong
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Temukan rangkaian bunga untuk momen istimewamu.
            </p>
            <Link
              to="/catalog"
              className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-raspberry px-7 font-semibold text-white transition hover:brightness-95"
            >
              Jelajahi katalog
            </Link>
          </section>
        ) : (
          <>
            <section
              id="cart-items"
              aria-label="Daftar produk di keranjang"
              className="mt-4 rounded-[20px] border border-[#ede6d6] bg-white px-4 pb-6 pt-2 sm:px-6"
            >
              <ul className="divide-y divide-[#ede6d6]">
                {cartItems.map(({ product, quantity }) => (
                  <li
                    key={product.id}
                    className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 sm:min-h-[104px] sm:flex-nowrap sm:gap-4 sm:py-0"
                  >
                    <Link
                      to={product.designId ? '/custom-bouquet' : `/catalog/${product.productId ?? product.id}`}
                      aria-label={`Lihat detail ${product.name}`}
                      className="block h-16 w-16 shrink-0 overflow-hidden rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green sm:h-20 sm:w-20"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={product.designId ? '/custom-bouquet' : `/catalog/${product.productId ?? product.id}`}
                        className="block break-words font-display text-base font-bold italic leading-tight text-[#454d31] hover:text-raspberry"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-[#6b7355]">
                        {productOptionLabel(product)} · {formatRupiah(product.price)}
                      </p>
                      <p
                        className={`mt-1 w-full rounded-full px-3 py-1.5 text-xs font-medium ${
                          product.stock > 0
                            ? 'bg-[#f5f7ea] text-[#5b6540]'
                            : 'bg-[#f7e1e8] text-[#952c4a]'
                        }`}
                      >
                        {product.stock > 0 ? 'Stok tersedia' : 'Stok belum tersedia'}
                      </p>
                    </div>

                    <div className={`ml-auto flex w-full shrink-0 flex-col items-end gap-2 sm:w-auto ${
                      product.stock <= 0 ? 'opacity-50' : ''
                    }`}>
                      <p className="text-right font-display text-base font-bold italic text-raspberry">
                        {formatRupiah(product.price * quantity)}
                      </p>
                      <div className="flex items-center gap-2.5">
                        <div
                          className="inline-flex h-9 items-center gap-3 rounded-full border border-[#ede6d6] bg-white px-[10px] py-1"
                          aria-label={`Jumlah ${product.name}`}
                        >
                          <button
                            type="button"
                            aria-label={`Kurangi jumlah ${product.name}`}
                            disabled={quantity <= 1 || product.stock <= 0}
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            className="flex h-full w-3.5 items-center justify-center disabled:cursor-not-allowed"
                          >
                            <img src={cartMinusIcon} alt="" aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[14px] text-center text-base font-medium text-[#2b3020]">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tambah jumlah ${product.name}`}
                            disabled={quantity >= product.stock || product.stock <= 0}
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            className="flex h-full w-3.5 items-center justify-center disabled:cursor-not-allowed"
                          >
                            <img src={cartPlusIcon} alt="" aria-hidden="true" className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(product.id)}
                          aria-label={`Hapus ${product.name} dari keranjang`}
                          className="flex h-8 w-6 items-center justify-center focus-visible:outline-2 focus-visible:outline-brand-green"
                        >
                          <img src={cartTrashIcon} alt="" aria-hidden="true" className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-2 border-t border-dashed border-[#d9d2be] pt-4">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-base font-bold text-[#2b3020]">Subtotal</h2>
                  <p className="font-display text-base font-bold italic text-[#b3405b]">
                    {formatRupiah(subtotal)}
                  </p>
                </div>
                <p className="mt-1 text-xs text-[#6b7355]">
                  Ongkir dan kode unik dihitung saat checkout.
                </p>
                {unavailableItems.length > 0 && (
                  <p role="status" className="mt-2 text-xs font-medium text-[#952c4a]">
                    Hapus produk yang stoknya belum tersedia sebelum checkout.
                  </p>
                )}
              </div>
              <Link
                to="/checkout"
                aria-disabled={unavailableItems.length > 0}
                onClick={(event) => {
                  if (unavailableItems.length > 0) event.preventDefault()
                }}
                className={`mt-3 flex min-h-12 w-full items-center justify-center gap-3 rounded-[12px] bg-brand-gradient px-5 py-3 text-center text-lg font-bold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green sm:mt-4 sm:min-h-14 sm:gap-4 sm:text-2xl ${
                  unavailableItems.length > 0 ? 'cursor-not-allowed opacity-50' : 'hover:brightness-95'
                }`}
              >
                Lanjut ke Checkout
                <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-white">
                  <img src={checkoutArrowIcon} alt="" className="h-[18px] w-[18px]" />
                </span>
              </Link>
            </section>
          </>
        )}
      </div>
    </main>
  )
}
