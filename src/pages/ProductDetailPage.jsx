import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCart } from '../context/useCart'
import { CATALOG_CATEGORIES } from '../data/catalog'
import { allProducts } from '../data/allProducts'
import CatalogProductCard from '../components/catalog/CatalogProductCard'
import ProductReviews from '../components/product/ProductReviews'
import { EMPTY_QUERY, getProductById, getProducts } from '../services/productService'
import { USE_MOCK } from '../config/features'
import { formatRupiah } from '../utils/format'

const SIZE_OPTIONS = [
  { label: 'Small', stems: 5, price: 295000 },
  { label: 'Medium', stems: 8, price: 365000 },
  { label: 'Large', stems: 15, price: 520000 },
]

const COLOR_OPTIONS = [
  { label: 'Pink', name: 'Pink Blush', color: '#e78ea9' },
  { label: 'Merah', name: 'Merah', color: '#c73a63' },
  { label: 'Ivory', name: 'Ivory', color: '#fffdf7' },
  { label: 'Lavender', name: 'Lavender', color: '#a18abc' },
]

const SAMPLE_REVIEWS = [
  {
    name: 'Nadya Putri',
    initial: 'N',
    date: '17 Nov 2026',
    size: 'Medium',
    color: 'Pink',
    text: 'Cantik banget, sama persis seperti di foto! Dikirim tepat waktu dan bunganya masih segar.',
    avatar: '#d94e74',
  },
  {
    name: 'Rizky Pratama',
    initial: 'R',
    date: '3 Nov 2026',
    size: 'Large',
    color: 'Pink',
    text: 'Order jam 12 siang, sore sudah sampai. Pacar suka sekali. Packing rapi dan ada kartu ucapannya.',
    avatar: '#9e82b6',
  },
  {
    name: 'Anisa Rahma',
    initial: 'A',
    date: '28 Okt 2026',
    size: 'Small',
    color: 'Ivory',
    text: 'Bagus dan wangi. Warnanya sedikit lebih pucat dari foto, tapi tetap cantik untuk hadiah.',
    avatar: '#8a9a52',
  },
]

const RATING_BREAKDOWN = [
  { stars: 5, count: 112 },
  { stars: 4, count: 12 },
  { stars: 3, count: 3 },
  { stars: 2, count: 1 },
  { stars: 1, count: 0 },
]

const SWATCHES = {
  pink: '#e78ea9', merah: '#c73a63', red: '#c73a63', ivory: '#fffdf7', putih: '#fffdf7', white: '#fffdf7',
  lavender: '#a18abc', ungu: '#a18abc', purple: '#a18abc', kuning: '#f2c94c', yellow: '#f2c94c',
  peach: '#f4b08a', orange: '#f29a52', oranye: '#f29a52', biru: '#7fa7d8', blue: '#7fa7d8', hijau: '#8fa55e', green: '#8fa55e',
}
const swatchFor = (name = '') => SWATCHES[name.toLowerCase().split(/\s+/)[0]] ?? 'linear-gradient(135deg,#e78ea9,#f2c94c,#a18abc)'
const titleCase = (text = '') => text.replace(/(^|\s)\S/g, (c) => c.toUpperCase())

const categoryLabel = (category) =>
  ({
    'hand-bouquet': 'Hand Bouquet',
    'bloom-box': 'Bloom Box',
    'vase-arrangement': 'Vase Arrangement',
    'graduation-bouquet': 'Buket Wisuda',
  })[category] ??
  CATALOG_CATEGORIES.find((item) => item.key === category)?.label ??
  'Rangkaian Bunga'

export default function ProductDetailPage() {
  const { id } = useParams()
  const [loaded, setLoaded] = useState(null)

  useEffect(() => {
    let active = true
    getProductById(id)
      .then((product) => {
        if (active) {
          setLoaded({ id, product, status: product ? 'ready' : 'missing' })
        }
      })
      .catch((error) => {
        if (!active) return
        console.error('Detail produk gagal dimuat.', error)
        setLoaded({ id, product: null, status: 'error' })
      })

    return () => {
      active = false
    }
  }, [id])

  const result = loaded?.id === id ? loaded : null
  const status = result?.status ?? 'loading'

  if (status === 'loading') {
    return (
      <main className="min-h-[55vh] bg-sage px-4 py-20 text-center text-brand-green">
        Memuat detail produk...
      </main>
    )
  }

  if (status === 'missing') {
    return (
      <main className="flex min-h-[55vh] flex-col items-center justify-center bg-sage px-4 text-center">
        <h1 className="font-figma-display text-7xl italic text-brand-green sm:text-6xl">
          Produk tidak ditemukan
        </h1>
        <Link
          to="/catalog"
          className="mt-6 inline-flex min-h-12 items-center rounded-full bg-raspberry px-7 font-semibold text-white transition hover:brightness-95"
        >
          Kembali ke katalog
        </Link>
      </main>
    )
  }

  if (status === 'error') {
    return (
      <main className="flex min-h-[55vh] flex-col items-center justify-center bg-sage px-4 text-center">
        <p role="alert" className="font-semibold text-raspberry">
          Detail produk gagal dimuat. Silakan coba lagi nanti.
        </p>
        <Link to="/catalog" className="mt-8 font-semibold text-brand-green underline">
          Kembali ke katalog
        </Link>
      </main>
    )
  }

  return <ProductDetailContent key={id} product={result.product} />
}

function ProductDetailContent({ product }) {
  const { addItem } = useCart()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)
  const [notice, setNotice] = useState('')
  // Ukuran = varian dari backend; warna = daftar warna produk. Data contoh hanya di mode mock.
  const sizeOptions = product.variants?.length
    ? product.variants
    : USE_MOCK
      ? SIZE_OPTIONS.map((size) => ({ key: size.label.toLowerCase(), label: size.label, stems: size.stems, price: size.price, stock: product.stock }))
      : []
  const colorOptions = Array.isArray(product.color) && product.color.length
    ? product.color.map((name) => ({ label: titleCase(name), name: titleCase(name), color: swatchFor(name) }))
    : USE_MOCK
      ? COLOR_OPTIONS
      : []
  const [selectedSize, setSelectedSize] = useState(
    () => (sizeOptions.find((size) => size.key === 'medium' && size.stock > 0) ?? sizeOptions.find((size) => size.stock > 0) ?? sizeOptions[0])?.key ?? ''
  )
  const [selectedColor, setSelectedColor] = useState(() => colorOptions[0]?.label ?? '')
  const variant = sizeOptions.find((size) => size.key === selectedSize) ?? null
  const price = variant?.price ?? product.price
  const stock = variant ? variant.stock : product.stock
  const [isFavorite, setIsFavorite] = useState(Boolean(product.wishlisted))
  const sameProductImages = USE_MOCK
    ? allProducts
        .filter((item) => item.name === product.name && item.category === product.category)
        .map((item) => item.image)
    : []
  const gallery = Array.isArray(product.images) && product.images.length
    ? [...new Set(product.images.filter(Boolean))]
    : [...new Set([product.image, ...sameProductImages].filter(Boolean))]
  const [selectedImage, setSelectedImage] = useState(gallery[0] ?? '')
  const [recommendations, setRecommendations] = useState({
    status: 'loading',
    items: [],
  })
  const [recommendationRequest, setRecommendationRequest] = useState(0)
  const isBestSeller =
    product.bestSeller === true ||
    product.bestSeller === 1 ||
    product.bestSeller === 'true' ||
    product.isBestSeller === true ||
    product.best_seller === true
  const soldOut = stock <= 0
  const description = product.description ??
    (product.ingredients
      ? `Buket tangan dengan ${product.ingredients}. Cocok untuk wisuda, ulang tahun, atau kejutan manis untuk orang tersayang.`
      : 'Rangkaian bunga pilihan yang dirangkai dengan penuh perhatian untuk melengkapi momen istimewa.')
  // rating & terjual dari backend ({ rating: { average, count }, sold })
  const ratingCount = product.rating?.count ?? (USE_MOCK ? 128 : 0)
  const rating = ratingCount > 0 ? (product.rating?.average ?? 4.9) : null
  const reviewCount = ratingCount > 0 ? ratingCount : null
  const soldCount = Number(product.sold ?? (USE_MOCK ? 340 : 0)) || null
  // harga coret mengikuti persentase diskon produk atau originalPrice, untuk ukuran apa pun yang dipilih
  const computedOriginal =
    product.originalPrice && product.originalPrice > price ? product.originalPrice : null
  const discount =
    product.discountPercent ||
    (computedOriginal
      ? Math.round(((computedOriginal - price) / computedOriginal) * 100)
      : USE_MOCK
        ? 9
        : 0)
  const originalPrice =
    computedOriginal ??
    (discount ? Math.round(price / (1 - discount / 100) / 1000) * 1000 : null)
  // baris keranjang per kombinasi produk + ukuran + warna
  const lineProduct = {
    ...product,
    productId: product.id,
    id: [product.id, variant?.key, selectedColor].filter(Boolean).join('::'),
    variantKey: variant?.key ?? null,
    size: variant?.label ?? null,
    color: selectedColor || null,
    price,
    stock,
    image: gallery[0] ?? product.image,
  }

  useEffect(() => {
    let active = true
    getProducts({ ...EMPTY_QUERY, page: 1 })
      .then(({ items }) => {
        if (!active) return
        const related = items
          .filter((item) => item.id !== product.id)
          .map((item, index) => {
            const matchingAttributes = ['flowerType', 'color', 'occasion'].reduce(
              (total, key) =>
                total +
                (product[key] ?? []).filter((value) =>
                  (item[key] ?? []).includes(value)
                ).length,
              0
            )
            const sameCategory = item.category === product.category ? 1 : 0
            return { item, index, score: sameCategory * 2 + matchingAttributes }
          })
          .sort((a, b) => b.score - a.score || a.index - b.index)
          .slice(0, 4)
          .map(({ item }) => item)

        setRecommendations({ status: 'ready', items: related })
      })
      .catch((error) => {
        if (!active) return
        console.error('Rekomendasi produk gagal dimuat.', error)
        setRecommendations({ status: 'error', items: [] })
      })

    return () => {
      active = false
    }
  }, [product, recommendationRequest])

  return (
    <main className="bg-ivory pb-14 pt-4 sm:pt-5">
      <div className="mx-auto w-full max-w-[1280px] px-4 md:px-12 xl:px-[70px]">
        <nav aria-label="Breadcrumb" className="text-xs font-medium text-[#8a8580]">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link to="/" className="hover:text-raspberry">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link to="/orders" className="hover:text-raspberry">My Orders</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link to="/catalog" className="hover:text-raspberry">Katalog</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="truncate font-semibold text-[#4A5034]">{product.name}</li>
          </ol>
        </nav>

        <section className="mt-5 grid items-start gap-6 md:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] lg:gap-10">
          <div className="min-w-0">
            <figure className="overflow-hidden rounded-3xl bg-white">
              <div className="relative overflow-hidden bg-[#f5f7ea]">
                <img
                  src={selectedImage || product.image}
                  alt={product.name}
                  className={`aspect-[1.06] w-full object-cover ${soldOut ? 'grayscale' : ''}`}
                />
                {soldOut && (
                  <span className="absolute left-3 top-3 rounded-full bg-neutral-900/80 px-5 py-1.5 text-sm font-semibold text-white sm:text-base">
                    Stok habis
                  </span>
                )}
              </div>
            </figure>
            {gallery.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-2.5 sm:mt-4 sm:gap-3.5">
                {gallery.slice(0, 4).map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    aria-label={`Tampilkan foto ${index + 1} ${product.name}`}
                    aria-pressed={selectedImage === image}
                    onClick={() => setSelectedImage(image)}
                    className={`overflow-hidden rounded-xl border-2 bg-white transition ${
                      selectedImage === image
                        ? 'border-[#B3405B]'
                        : 'border-transparent hover:border-[#d7a1ad]'
                    }`}
                  >
                    <img src={image} alt="" className="aspect-[1.15] w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#f7e1e8] px-3.5 py-1 text-xs font-medium text-[#a64b62]">
                {categoryLabel(product.category)}
              </span>
              {isBestSeller && (
                <span className="rounded-full bg-[#eff2e4] px-3.5 py-1 text-xs font-medium text-[#4b5232]">
                  Best Seller
                </span>
              )}
            </div>
            <h1 className="mt-3.5 font-display text-3xl font-bold italic leading-tight text-[#4A5034] sm:text-[38px] lg:text-[42px]">
              {product.name}
            </h1>
            {rating != null && (
              <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs text-[#6b7355] sm:text-sm">
                <span className="tracking-[2px] text-[#e9a629]" aria-label={`${rating} dari 5 bintang`}>
                  ★★★★★
                </span>
                <span className="font-bold text-[#2e3222]">{rating}</span>
                {reviewCount != null && (
                  <>
                    <span>·</span>
                    <a href="#reviews" className="underline-offset-2 hover:underline">
                      {reviewCount} ulasan
                    </a>
                  </>
                )}
                {soldCount != null && (
                  <>
                    <span>·</span>
                    <span>{soldCount} terjual</span>
                  </>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <p className="font-display text-4xl font-bold italic text-[#b3405b] sm:text-[42px]">
                {formatRupiah(price)}
              </p>
              {originalPrice > price && (
                <>
                  <s className="text-sm text-neutral-500 sm:text-base">{formatRupiah(originalPrice)}</s>
                  <span className="rounded bg-[#b3405b] px-2 py-0.5 text-xs font-bold text-white">
                    -{discount}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-3.5 text-xs leading-relaxed text-[#6b7355] sm:text-sm">
              {description}
            </p>

            {sizeOptions.length > 0 && <fieldset className="mt-5">
              <legend className="text-xs font-semibold text-[#2e3222] sm:text-sm">Ukuran</legend>
              <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
                {sizeOptions.map((size) => (
                  <button
                    key={size.key}
                    type="button"
                    aria-pressed={selectedSize === size.key}
                    disabled={size.stock <= 0}
                    onClick={() => {
                      setSelectedSize(size.key)
                      setQuantity(1)
                    }}
                    className={`min-w-0 rounded-xl border-2 px-3.5 py-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      selectedSize === size.key
                        ? 'border-[#d7788f] bg-[#fff7f8]'
                        : 'border-[#ebe2d8] bg-white hover:border-[#d7a1ad]'
                    }`}
                  >
                    <span className={`block text-sm font-bold ${selectedSize === size.key ? 'text-[#b3405b]' : 'text-[#2e3222]'}`}>{size.label}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-[#6b7355]">
                      {size.stems ? `${size.stems} tangkai · ` : ''}
                      <span className="font-medium text-[#2e3222]">
                        {size.stock <= 0 ? 'Habis' : formatRupiah(size.price)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>}

            {colorOptions.length > 0 && <fieldset className="mt-5">
              <legend className="flex w-full items-center justify-between text-xs font-semibold text-[#2e3222] sm:text-sm">
                <span>Warna</span>
                <span className="font-normal text-[#6b7355]">
                  {colorOptions.find((option) => option.label === selectedColor)?.name}
                </span>
              </legend>
              <div className="mt-2.5 flex flex-wrap items-start gap-4">
                {colorOptions.map((option) => {
                  const active = selectedColor === option.label
                  return (
                    <div key={option.label} className="flex flex-col items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={option.label}
                        aria-pressed={active}
                        onClick={() => setSelectedColor(option.label)}
                        className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                          active ? 'ring-2 ring-[#b3405b] ring-offset-2' : 'hover:scale-105'
                        }`}
                      >
                        <span
                          className="h-9 w-9 rounded-full border border-[#dfd6cc]"
                          style={{ background: option.color }}
                        />
                      </button>
                      <span className="text-center text-[11px] text-[#6b7355]">
                        {option.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </fieldset>}

            {soldOut ? (
              <div className="mt-6">
                <p className="text-base font-semibold text-raspberry">Stok habis</p>
                <button
                  type="button"
                  disabled
                  className="mt-3 flex h-12 w-full cursor-not-allowed items-center justify-center rounded-xl bg-neutral-300 text-base font-semibold text-neutral-600"
                >
                  Stok habis
                </button>
              </div>
            ) : (
              <>
                <div className="mt-5 flex flex-wrap items-center gap-3 sm:gap-4">
                  <label htmlFor="product-quantity" className="text-xs font-semibold text-[#2e3222] sm:text-sm">
                    Jumlah
                  </label>
                  <div className="inline-flex h-10 items-center overflow-hidden rounded-full border border-[#ebe2d8] bg-white px-1">
                    <button
                      type="button"
                      aria-label="Kurangi jumlah"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                      className="h-full w-9 text-base font-semibold text-[#4b5232] hover:text-[#b3405b] disabled:opacity-40"
                    >
                      −
                    </button>
                    <input
                      id="product-quantity"
                      type="number"
                      min="1"
                      max={stock}
                      value={quantity}
                      onChange={(event) => {
                        const next = Number(event.target.value)
                        if (Number.isInteger(next) && next >= 1) {
                          setQuantity(Math.min(next, stock))
                        }
                      }}
                      className="h-full w-10 bg-transparent text-center text-sm font-semibold text-[#2e3222] outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Tambah jumlah"
                      disabled={quantity >= stock}
                      onClick={() => setQuantity((current) => Math.min(stock, current + 1))}
                      className="h-full w-9 text-base font-semibold text-[#4b5232] hover:text-[#b3405b] disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-[#6b7355]">Stok tersedia: {stock}</span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-3 sm:grid sm:grid-cols-[1fr_1.2fr_48px]">
                  <button
                    type="button"
                    onClick={() => {
                      if (addItem(lineProduct, Math.min(quantity, stock))) {
                        setNotice('Produk berhasil ditambahkan ke keranjang.')
                      }
                    }}
                    className="flex h-12 min-w-[130px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#5b6540] bg-white px-3 text-sm font-semibold text-[#4b5232] transition hover:bg-[#f5f7ea]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 1.9-1.4L21 8H6" />
                      <circle cx="10" cy="20" r="1" />
                      <circle cx="18" cy="20" r="1" />
                    </svg>
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (addItem(lineProduct, Math.min(quantity, stock))) navigate('/checkout')
                    }}
                    className="flex h-12 min-w-[130px] flex-1 items-center justify-center rounded-xl bg-[#b3405b] px-4 text-sm font-semibold text-white transition hover:brightness-95"
                  >
                    Buy Now
                  </button>
                  <button
                    type="button"
                    aria-label={isFavorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}
                    aria-pressed={isFavorite}
                    onClick={() => setIsFavorite((value) => !value)}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#d7788f] bg-[#fff7f8] text-[#b3405b] transition hover:bg-[#f9e4e9]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
                      fill={isFavorite ? '#b3405b' : '#f4bac7'}
                      stroke="#b3405b"
                      strokeWidth="1.7"
                      aria-hidden="true"
                    >
                      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                    </svg>
                  </button>
                </div>
                {notice && (
                  <p role="status" className="mt-3 text-sm font-medium text-[#4b5232]">
                    {notice}{' '}
                    <Link to="/cart" className="font-semibold text-[#b3405b] underline underline-offset-2">Lihat keranjang</Link>
                  </p>
                )}
              </>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f5f7ea] px-4 py-3 text-xs font-medium text-[#4b5232] sm:px-5">
              <span>Same-day delivery Jakarta &amp; sekitarnya</span>
              <span>Order sebelum 14:00 WIB</span>
            </div>
          </div>
        </section>

        <ProductReviews productId={product.id} preview={USE_MOCK ? { rating, reviewCount, breakdown: RATING_BREAKDOWN, items: SAMPLE_REVIEWS } : null} />
      </div>

      <section
        aria-labelledby="related-products-heading"
        className="mx-auto mt-14 w-full max-w-[1280px] px-4 md:px-12 xl:px-[70px]"
      >
        <h2 id="related-products-heading" className="mb-5 font-display text-2xl font-bold italic text-[#4A5034] sm:text-3xl">
          Rekomendasi Bunga Lainnya
        </h2>
        {recommendations.status === 'loading' ? (
          <p className="mt-6 text-sm text-neutral-600">Memuat rekomendasi...</p>
        ) : recommendations.status === 'error' ? (
          <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-neutral-700">
            <p role="alert">Rekomendasi belum dapat dimuat.</p>
            <button
              type="button"
              onClick={() => setRecommendationRequest((current) => current + 1)}
              className="font-semibold text-raspberry underline underline-offset-2"
            >
              Coba lagi
            </button>
          </div>
        ) : recommendations.items.length > 0 ? (
          <ul className="mt-1 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {recommendations.items.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/catalog/${item.id}`}
                  aria-label={`Lihat detail ${item.name}`}
                  className="block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spring-green"
                >
                  <CatalogProductCard product={item} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-sm text-neutral-600">
            Belum ada produk lain yang bisa direkomendasikan.
          </p>
        )}
      </section>
    </main>
  )
}
