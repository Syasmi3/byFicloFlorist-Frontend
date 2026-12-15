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
    'vase-arrangement': 'Rangkaian Vas',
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
  const [isFavorite, setIsFavorite] = useState(false)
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
  // harga coret mengikuti persentase diskon produk, untuk ukuran apa pun yang dipilih
  const discount = product.discountPercent || (USE_MOCK ? 9 : 0)
  const originalPrice = discount ? Math.round(price / (1 - discount / 100) / 1000) * 1000 : null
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
    <main className="bg-ivory pb-10">
      <div
        className="mx-auto w-full max-w-[1188px] px-4 pt-0 sm:px-6 md:px-[4.5vw] xl:px-0"
        style={{ width: 'calc(100% + (100vw - 100%))' }}
      >
        <nav aria-label="Breadcrumb" className="text-base text-[#6b7355] sm:text-[17px]">
          <ol className="flex flex-wrap items-center gap-3">
            <li><Link to="/" className="hover:text-raspberry">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link to="/orders" className="hover:text-raspberry">My Orders</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link to="/catalog" className="hover:text-raspberry">Katalog</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="truncate font-medium text-[#4b5232]">{product.name}</li>
          </ol>
        </nav>

        <section className="mt-0 grid items-start gap-5 md:grid-cols-2 md:gap-9">
          <div className="min-w-0">
            <figure className="overflow-hidden rounded-3xl bg-white">
              <div className="relative overflow-hidden bg-[#f5f7ea]">
                <img
                  src={selectedImage || product.image}
                  alt={product.name}
                  className={`aspect-[1.13] w-full object-cover ${soldOut ? 'grayscale' : ''}`}
                />
                {soldOut && (
                  <span className="absolute left-3 top-3 rounded-full bg-neutral-900/80 px-6 py-2 text-[17px] font-semibold text-white">
                    Stok habis
                  </span>
                )}
              </div>
            </figure>
            {gallery.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-4">
                {gallery.slice(0, 4).map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    aria-label={`Tampilkan foto ${index + 1} ${product.name}`}
                    aria-pressed={selectedImage === image}
                    onClick={() => setSelectedImage(image)}
                    className={`overflow-hidden rounded-xl border-2 ${
                      selectedImage === image ? 'border-[#a64b62]' : 'border-transparent'
                    }`}
                  >
                    <img src={image} alt="" className="aspect-[1.25] w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#f7e1e8] px-5 py-2 text-[15px] font-medium text-[#a64b62]">
                {categoryLabel(product.category)}
              </span>
              {product.bestSeller && (
                <span className="rounded-full bg-[#f5f7ea] px-5 py-2 text-[15px] font-medium text-[#4b5232]">
                  Best Seller
                </span>
              )}
            </div>
            <h1 className="mt-6 font-display text-4xl font-bold italic leading-tight text-[#4b5232] sm:text-[44px]">
              {product.name}
            </h1>
            {rating != null && (
              <div className="mt-4 flex flex-wrap items-center gap-3 text-base text-[#6b7355]">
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

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <p className="font-display text-5xl font-bold italic text-[#b3405b]">
                {formatRupiah(price)}
              </p>
              {originalPrice > price && (
                <>
                  <s className="text-base text-neutral-500">{formatRupiah(originalPrice)}</s>
                  <span className="rounded bg-[#b3405b] px-3 py-1 text-[15px] font-bold text-white">
                    -{discount}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-4 text-base leading-[1.55] text-[#6b7355]">
              {description}
            </p>

            {sizeOptions.length > 0 && <fieldset className="mt-6">
              <legend className="text-base font-semibold text-[#2e3222]">Ukuran</legend>
              <div className="mt-2 grid grid-cols-3 gap-4">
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
                    className={`min-w-0 rounded-xl border-2 px-4 py-3 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      selectedSize === size.key
                        ? 'border-[#d7788f] bg-[#fff7f8]'
                        : 'border-[#ebe2d8] bg-white hover:border-[#d7a1ad]'
                    }`}
                  >
                    <span className={`block text-[17px] font-semibold ${selectedSize === size.key ? 'text-[#b3405b]' : 'text-[#2e3222]'}`}>{size.label}</span>
                    <span className="mt-1 block text-sm leading-5 text-[#6b7355]">
                      {size.stems ? `${size.stems} tangkai` : 'Ukuran'}
                      <span className="block font-medium text-[#2e3222]">{size.stock <= 0 ? 'Habis' : formatRupiah(size.price)}</span>
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>}

            {colorOptions.length > 0 && <fieldset className="mt-6">
              <legend className="flex w-full items-center justify-between text-base font-semibold text-[#2e3222]">
                <span>Warna</span>
                <span className="font-normal text-[#6b7355]">
                  {colorOptions.find((option) => option.label === selectedColor)?.name}
                </span>
              </legend>
              <div className="mt-2 flex items-center gap-4">
                {colorOptions.map((option) => (
                  <button
                    key={option.label}
                    type="button"
                    aria-label={option.label}
                    aria-pressed={selectedColor === option.label}
                    onClick={() => setSelectedColor(option.label)}
                    className={`flex h-12 w-12 items-center justify-center rounded-full ${
                      selectedColor === option.label ? 'ring-2 ring-[#b3405b] ring-offset-2' : ''
                    }`}
                  >
                    <span
                      className="h-10 w-10 rounded-full border border-[#dfd6cc]"
                      style={{ background: option.color }}
                    />
                  </button>
                ))}
              </div>
              <div className="mt-2 flex gap-4">
                {colorOptions.map((option) => (
                  <span key={option.label} className="w-12 overflow-visible whitespace-nowrap text-center text-sm text-[#6b7355]">
                    {option.label}
                  </span>
                ))}
              </div>
            </fieldset>}

            {soldOut ? (
              <div className="mt-6">
                <p className="text-[17px] font-semibold text-raspberry">Stok habis</p>
                <button
                  type="button"
                  disabled
                  className="mt-4 flex h-14 w-full cursor-not-allowed items-center justify-center rounded-xl bg-neutral-300 text-[17px] font-semibold text-neutral-600"
                >
                  Stok habis
                </button>
              </div>
            ) : (
              <>
                <div className="mt-6 flex items-center gap-4">
                  <label htmlFor="product-quantity" className="text-base font-semibold text-[#2e3222]">
                    Jumlah
                  </label>
                  <div className="inline-flex h-12 items-center overflow-hidden rounded-xl border border-[#ebe2d8] bg-white">
                    <button
                      type="button"
                      aria-label="Kurangi jumlah"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                      className="h-full w-12 text-[17px] font-semibold text-[#4b5232] hover:bg-[#f5f7ea] disabled:opacity-40"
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
                      className="h-full w-12 border-x border-[#ebe2d8] bg-transparent text-center text-base font-semibold text-[#4b5232] outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Tambah jumlah"
                      disabled={quantity >= stock}
                      onClick={() => setQuantity((current) => Math.min(stock, current + 1))}
                      className="h-full w-12 text-[17px] font-semibold text-[#4b5232] hover:bg-[#f5f7ea] disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-[15px] text-[#6b7355]">Stok tersedia: {stock}</span>
                </div>

                <div className="mt-6 grid grid-cols-[1fr_1.2fr_56px] gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (addItem(lineProduct, Math.min(quantity, stock))) {
                        setNotice('Produk berhasil ditambahkan ke keranjang.')
                      }
                    }}
                    className="flex h-14 items-center justify-center gap-2 rounded-xl border border-[#5b6540] bg-white px-2 text-[15px] font-semibold text-[#4b5232] transition hover:bg-[#f5f7ea]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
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
                    className="flex h-14 items-center justify-center rounded-xl bg-[#b3405b] px-4 text-[15px] font-semibold text-white transition hover:brightness-95"
                  >
                    Buy Now
                  </button>
                  <button
                    type="button"
                    aria-label={isFavorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}
                    aria-pressed={isFavorite}
                    onClick={() => setIsFavorite((value) => !value)}
                    className="flex h-14 w-12 items-center justify-center rounded-xl border border-[#b3405b] bg-[#fff7f8] text-[#b3405b]"
                  >
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
                    </svg>
                  </button>
                </div>
                {notice && (
                  <p role="status" className="mt-4 text-base font-medium text-[#4b5232]">
                    {notice}{' '}
                    <Link to="/cart" className="underline underline-offset-2">Lihat keranjang</Link>
                  </p>
                )}
              </>
            )}

            <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-[#f5f7ea] px-5 py-4 text-sm font-medium text-[#4b5232]">
              <span>Same-day delivery Jakarta &amp; sekitarnya</span>
              <span>Order sebelum 14:00 WIB</span>
            </div>
          </div>
        </section>

        <ProductReviews productId={product.id} preview={USE_MOCK ? { rating, reviewCount, breakdown: RATING_BREAKDOWN, items: SAMPLE_REVIEWS } : null} />
      </div>

      <section
        aria-labelledby="related-products-heading"
        className="mx-auto mt-16 w-full max-w-[1188px] px-4 sm:px-6 md:px-[4.5vw] xl:px-0"
        style={{ width: 'calc(100% + (100vw - 100%))' }}
      >
        <h2 id="related-products-heading" className="font-display text-3xl font-bold italic text-[#4b5232] sm:text-4xl mb-6">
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
          <ul className="mt-1 grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-9">
            {recommendations.items.map((item) => (
              <li key={item.id}>
                <CatalogProductCard product={item} />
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
