import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCart } from '../context/useCart'
import { CATALOG_CATEGORIES } from '../data/catalog'
import { EMPTY_QUERY, getProductById, getProducts } from '../services/productService'
import { formatRupiah } from '../utils/format'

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
        <h1 className="font-figma-display text-4xl italic text-brand-green sm:text-5xl">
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
        <Link to="/catalog" className="mt-4 font-semibold text-brand-green underline">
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
  const gallery = Array.isArray(product.images) && product.images.length
    ? product.images.filter(Boolean)
    : [product.image].filter(Boolean)
  const [selectedImage, setSelectedImage] = useState(gallery[0] ?? '')
  const [recommendations, setRecommendations] = useState({
    status: 'loading',
    items: [],
  })
  const [recommendationRequest, setRecommendationRequest] = useState(0)
  const soldOut = product.stock <= 0
  const description =
    product.description ??
    (product.ingredients
      ? `Rangkaian bunga pilihan dengan ${product.ingredients}. Dirangkai dengan penuh perhatian untuk melengkapi momen istimewa.`
      : 'Rangkaian bunga pilihan yang dirangkai dengan penuh perhatian untuk melengkapi momen istimewa.')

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
    <main className="bg-ivory pb-10 sm:pb-14">
      <div className="mx-auto max-w-[1188px] px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-6">
        <div className="flex flex-wrap items-center gap-3">
          <nav aria-label="Breadcrumb" className="min-w-0 text-[11px] text-[#6b7355] sm:text-xs">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link to="/" className="hover:text-raspberry">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/orders" className="hover:text-raspberry">My Orders</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/catalog" className="hover:text-raspberry">Katalog</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="max-w-[12rem] truncate font-medium text-[#4b5232] sm:max-w-none">
                {product.name}
              </li>
            </ol>
          </nav>
        </div>

        <section className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-8">
          <div className="min-w-0">
            <figure className="overflow-hidden rounded-[14px] border border-[#ebe2d8] bg-white">
              <div className="relative overflow-hidden bg-[#f5f7ea]">
                <img
                  src={selectedImage || product.image}
                  alt={product.name}
                  className={`aspect-[1/1] w-full object-cover ${soldOut ? 'grayscale' : ''}`}
                />
                {soldOut && (
                  <span className="absolute left-3 top-3 rounded-full bg-neutral-900/80 px-3 py-1.5 text-xs font-semibold text-white">
                    Stok habis
                  </span>
                )}
              </div>
            </figure>
            {gallery.length > 1 && (
              <div className="mt-2 grid grid-cols-4 gap-2">
                {gallery.slice(0, 4).map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    aria-label={`Tampilkan foto ${index + 1} ${product.name}`}
                    aria-pressed={selectedImage === image}
                    onClick={() => setSelectedImage(image)}
                    className={`overflow-hidden rounded-lg border-2 ${
                      selectedImage === image ? 'border-[#a64b62]' : 'border-transparent'
                    }`}
                  >
                    <img src={image} alt="" className="aspect-square w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <span className="inline-flex rounded-full bg-[#f5f7ea] px-3 py-1 text-[10px] font-medium text-[#4b5232]">
              {categoryLabel(product.category)}
            </span>
            <h1 className="mt-2 font-display text-2xl font-bold italic leading-tight text-[#4b5232] sm:text-3xl">
              {product.name}
            </h1>

            {Number.isFinite(product.rating) && (
              <p className="mt-2 text-xs text-[#6b7355]">
                <span className="text-amber-500" aria-hidden="true">★★★★★</span>
                <span className="ml-2 font-semibold">{product.rating}</span>
                {Number.isFinite(product.reviewCount) && (
                  <span className="ml-2">· {product.reviewCount} ulasan</span>
                )}
              </p>
            )}
            <div className="mt-3 border-b border-[#ebe2d8] pb-3">
              <p className="font-display text-2xl font-bold italic text-[#a64b62] sm:text-3xl">
                {formatRupiah(product.price)}
              </p>
              {product.originalPrice > product.price && (
                <p className="mt-1 text-xs text-neutral-500">
                  <s>{formatRupiah(product.originalPrice)}</s>
                  {product.discount && <span className="ml-2 text-raspberry">-{product.discount}%</span>}
                </p>
              )}
            </div>

            <div className="mt-3">
              <h2 className="text-xs font-semibold text-[#2e3222]">
                Detail rangkaian
              </h2>
              <p className="mt-1 text-xs leading-5 text-[#6b7355]">
                {product.ingredients ?? 'Detail jenis bunga menyusul'}
              </p>
            </div>

            <p className="mt-2 text-xs leading-5 text-[#6b7355]">{description}</p>

            {(product.color ?? []).length > 0 && (
              <fieldset className="mt-3">
                <legend className="text-xs font-semibold text-[#2e3222]">Warna</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.color.map((color) => (
                    <span
                      key={color}
                      className="rounded-full border border-[#ebe2d8] bg-white px-3 py-1 text-[10px] capitalize text-[#4b5232]"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </fieldset>
            )}

            {soldOut ? (
              <div className="mt-4">
                <p className="text-sm font-semibold text-raspberry">Stok habis</p>
                <button
                  type="button"
                  disabled
                  className="mt-3 inline-flex min-h-10 w-full cursor-not-allowed items-center justify-center rounded-lg bg-neutral-300 px-6 text-sm font-semibold text-neutral-600"
                >
                  Tambah ke keranjang
                </button>
              </div>
            ) : (
              <div className="mt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label htmlFor="product-quantity" className="text-xs font-semibold text-[#2e3222]">
                    Jumlah
                  </label>
                  <span className="text-[10px] text-[#6b7355]">
                    Stok tersedia: <strong className="text-[#4b5232]">{product.stock}</strong>
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <div className="inline-flex h-9 items-center overflow-hidden rounded-lg border border-[#ebe2d8] bg-white">
                    <button
                      type="button"
                      aria-label="Kurangi jumlah"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                      className="h-full w-9 font-semibold text-[#4b5232] hover:bg-[#f5f7ea] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      −
                    </button>
                    <input
                      id="product-quantity"
                      type="number"
                      min="1"
                      max={product.stock}
                      value={quantity}
                      onChange={(event) => {
                        const next = Number(event.target.value)
                        if (Number.isInteger(next) && next >= 1) {
                          setQuantity(Math.min(next, product.stock))
                        }
                      }}
                      className="h-full w-10 border-x border-[#ebe2d8] bg-transparent text-center text-xs font-semibold text-[#4b5232] outline-none"
                    />
                    <button
                      type="button"
                      aria-label="Tambah jumlah"
                      disabled={quantity >= product.stock}
                      onClick={() => setQuantity((current) => Math.min(product.stock, current + 1))}
                      className="h-full w-9 font-semibold text-[#4b5232] hover:bg-[#f5f7ea] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-[10px] text-neutral-500">
                    Maksimal sesuai stok yang tersedia
                  </span>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (addItem(product, quantity)) {
                        setNotice('Produk berhasil ditambahkan ke keranjang.')
                      }
                    }}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#5b6540] bg-white px-4 text-xs font-semibold text-[#4b5232] transition hover:bg-[#f5f7ea]"
                  >
                    Tambah ke Keranjang
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (addItem(product, quantity)) navigate('/checkout')
                    }}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#a64b62] px-4 text-xs font-semibold text-white transition hover:brightness-95"
                  >
                    Pesan Sekarang
                  </button>
                </div>
                {notice && (
                  <p role="status" className="mt-3 text-xs font-medium text-[#4b5232]">
                    {notice}{' '}
                    <Link to="/cart" className="underline underline-offset-2">
                      Lihat keranjang
                    </Link>
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

      </div>

      <section
        aria-labelledby="related-products-heading"
        className="mx-auto max-w-[1188px] px-4 sm:px-6"
      >
        <h2
          id="related-products-heading"
          className="font-display text-xl font-bold italic text-[#4b5232] sm:text-2xl"
        >
          Rekomendasi Bunga Lainnya
        </h2>
        {recommendations.status === 'loading' ? (
          <p className="mt-5 text-sm text-neutral-600">Memuat rekomendasi...</p>
        ) : recommendations.status === 'error' ? (
          <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-neutral-700">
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
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {recommendations.items.map((item) => (
              <li key={item.id}>
                <article className="h-full overflow-hidden rounded-xl border border-raspberry/40 bg-white p-2.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-3">
                  <Link to={`/catalog/${item.id}`} className="block">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="aspect-square w-full rounded-lg object-cover"
                    />
                    <p className="mt-2 text-[10px] text-neutral-600 sm:text-xs">
                      {categoryLabel(item.category)}
                    </p>
                    <h3 className="mt-1 line-clamp-2 min-h-9 font-figma-display text-sm font-semibold italic leading-5 text-brand-green sm:text-base">
                      {item.name}
                    </h3>
                    {item.ingredients && (
                      <p className="mt-1 line-clamp-1 text-[10px] text-neutral-500 sm:text-xs">
                        {item.ingredients}
                      </p>
                    )}
                  </Link>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-neutral-900 sm:text-sm">
                      {formatRupiah(item.price)}
                    </p>
                    <button
                      type="button"
                      disabled={item.stock <= 0}
                      onClick={() => addItem(item)}
                      aria-label={`Tambah ${item.name} ke keranjang`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F7C8D4] font-semibold text-raspberry transition hover:bg-[#E8A5AF] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-5 text-sm text-neutral-600">
            Belum ada produk lain yang bisa direkomendasikan.
          </p>
        )}
      </section>
    </main>
  )
}
