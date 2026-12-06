import { Link } from 'react-router-dom'
import { useCart } from '../context/useCart'
import { formatRupiah } from '../utils/format'

const categoryLabel = (category) =>
  ({
    'hand-bouquet': 'Hand Bouquet',
    'bloom-box': 'Bloom Box',
    'vase-arrangement': 'Rangkaian Vas',
  })[category] ?? 'Rangkaian Bunga'

function TrashIcon() {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.7}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16m-10 0V4h4v3m-8 0 .8 13h10.4L18 7m-8 4v5m4-5v5" />
    </svg>
  )
}

export default function CartPage() {
  const { cartItems, itemCount, subtotal, updateQuantity, removeItem } = useCart()
  const unavailableItems = cartItems.filter(({ product }) => product.stock <= 0)

  return (
    <main className="min-h-[55vh] bg-ivory pb-8 sm:pb-10">
      <div className="mx-auto max-w-[1164px] px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold italic leading-none text-[#454d31] sm:text-[28px]">
              Keranjang Saya
            </h1>
            <span className="inline-flex min-h-7 items-center rounded-full bg-[#f9ecef] px-3 text-xs font-medium text-[#8e3048]">
              {itemCount} item
            </span>
          </div>
          <Link
            to="/catalog"
            className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[#b3405b] hover:underline"
          >
            Lanjut belanja <span aria-hidden="true">→</span>
          </Link>
        </header>

        {cartItems.length === 0 ? (
          <section className="mt-4 rounded-[20px] border border-[#ede6d6] bg-white px-5 py-14 text-center sm:py-16">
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
              aria-label="Daftar produk di keranjang"
              className="mt-4 rounded-[20px] border border-[#ede6d6] bg-white px-4 pb-5 pt-2 sm:px-6 sm:pb-6"
            >
              <ul className="divide-y divide-[#ede6d6]">
                {cartItems.map(({ product, quantity }) => (
                  <li
                    key={product.id}
                    className={`flex flex-wrap items-center gap-x-3 gap-y-2 py-3 sm:flex-nowrap sm:gap-4 sm:py-3 ${
                      product.stock <= 0 ? 'opacity-55' : ''
                    }`}
                  >
                    <Link
                      to={`/catalog/${product.id}`}
                      aria-label={`Lihat detail ${product.name}`}
                      className="block h-[60px] w-[60px] shrink-0 overflow-hidden rounded-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green sm:h-[72px] sm:w-[72px]"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/catalog/${product.id}`}
                        className="block break-words font-display text-sm font-bold italic leading-tight text-[#454d31] hover:text-raspberry sm:text-base"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-[#6b7355]">
                        {categoryLabel(product.category)} · {formatRupiah(product.price)}
                      </p>
                      <p
                        className={`mt-1 rounded-full px-3 py-1 text-[11px] font-medium ${
                          product.stock > 0
                            ? 'bg-[#f5f7ea] text-[#5b6540]'
                            : 'bg-[#f7e1e8] text-[#952c4a]'
                        }`}
                      >
                        {product.stock > 0 ? 'Stok tersedia' : 'Stok belum tersedia'}
                      </p>
                    </div>

                    <p className="ml-auto min-w-[92px] text-right font-display text-sm font-bold italic text-raspberry sm:min-w-[120px] sm:text-base">
                      {formatRupiah(product.price * quantity)}
                    </p>

                    <div className="flex shrink-0 items-center gap-2">
                      <div
                        className="inline-flex h-8 items-center rounded-full border border-[#ede6d6] bg-white sm:h-9"
                        aria-label={`Jumlah ${product.name}`}
                      >
                        <button
                          type="button"
                          aria-label={`Kurangi jumlah ${product.name}`}
                          disabled={quantity <= 1 || product.stock <= 0}
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="h-full w-8 rounded-l-full text-[#5b6540] hover:bg-sage disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          −
                        </button>
                        <span className="min-w-7 text-center text-sm font-medium text-[#2b3020]">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Tambah jumlah ${product.name}`}
                          disabled={quantity >= product.stock || product.stock <= 0}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="h-full w-8 rounded-r-full text-[#5b6540] hover:bg-sage disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        aria-label={`Hapus ${product.name} dari keranjang`}
                        className="flex h-8 w-6 items-center justify-center text-[#777a64] transition hover:text-raspberry focus-visible:outline-2 focus-visible:outline-brand-green"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-2 border-t border-dashed border-[#d9d2be] pt-3">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-sm font-bold text-[#2b3020] sm:text-base">Subtotal</h2>
                  <p className="font-display text-base font-bold italic text-[#b3405b] sm:text-lg">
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
                className={`mt-3 flex min-h-12 w-full items-center justify-center gap-3 rounded-[12px] bg-brand-gradient px-5 text-center text-lg font-bold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green sm:mt-4 sm:min-h-[52px] sm:text-2xl ${
                  unavailableItems.length > 0 ? 'cursor-not-allowed opacity-50' : 'hover:brightness-95'
                }`}
              >
                Lanjut ke Checkout
                <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xl leading-none text-[#7c884c]">
                  →
                </span>
              </Link>
            </section>
          </>
        )}
      </div>
    </main>
  )
}
