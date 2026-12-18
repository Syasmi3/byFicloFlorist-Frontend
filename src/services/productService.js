import api, { toApiError } from './api'
import { USE_MOCK } from '../config/features'
import { allProducts, FILTER_GROUPS } from '../data/allProducts'
import { CATALOG_CATEGORIES } from '../data/catalog'

/*
 * KONTRAK API
 * GET /api/v1/products
 *   query: search, category, flowerType, occasion, color, recipient, availability,
 *          minPrice, maxPrice
 *          (multi-nilai dipisah koma, contoh flowerType=roses,lilies),
 *          sort = default | price-asc | price-desc | name-asc, page, limit
 *   200 -> { data: { items: Product[], total, page, pageSize, facets } }
 *   facets = { category: { 'hand-bouquet': 20 }, flowerType: { roses: 18, ... }, occasion: {...}, ... }
 *            (jumlah per opsi, dihitung dari seluruh katalog)
 *   Product = { id, name, category, ingredients, price, image, flowerType[], occasion[],
 *               color[], recipient[], stock, bestSeller }
 */

export const PAGE_SIZE = 9

// API mengirim `image` berupa kunci aset (mis. "best-seller/001.jpg"); ubah ke URL aset Vite.
const imageFiles = import.meta.glob('../assets/{best-seller,our-katalog}/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
})
export const resolveImage = (key) =>
  !key ? null : /^https?:\/\//.test(key) ? key : imageFiles[`../assets/${key}`] ?? null

export const EMPTY_QUERY = {
  search: '',
  category: 'all',
  minPrice: '',
  maxPrice: '',
  flowerType: [],
  occasion: [],
  color: [],
  recipient: [],
  size: [],
  availability: [],
  sort: 'default',
  page: 1,
}

const wait = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms))

const availabilityOf = (product) => (product.stock > 0 ? 'in-stock' : 'out-of-stock')

function computeFacets() {
  const facets = { category: {} }
  CATALOG_CATEGORIES.filter((item) => item.key !== 'all').forEach((item) => {
    facets.category[item.key] = allProducts.filter(
      (product) => product.category === item.key
    ).length
  })
  FILTER_GROUPS.forEach((group) => {
    facets[group.key] = {}
    group.options.forEach((option) => {
      facets[group.key][option.value] = allProducts.filter((product) =>
        group.key === 'availability'
          ? availabilityOf(product) === option.value
          : product[group.key].includes(option.value)
      ).length
    })
  })
  return facets
}

async function getMockProducts(query) {
  await wait()
  let items = allProducts.filter((product) => {
    if (query.category !== 'all' && product.category !== query.category) return false
    if (query.minPrice && product.price < Number(query.minPrice)) return false
    if (query.maxPrice && product.price > Number(query.maxPrice)) return false
    const text = query.search.trim().toLowerCase()
    if (
      text &&
      !`${product.name} ${product.ingredients ?? ''}`.toLowerCase().includes(text)
    ) {
      return false
    }
    return FILTER_GROUPS.every((group) => {
      const selected = query[group.key]
      if (selected.length === 0) return true
      if (group.key === 'availability') return selected.includes(availabilityOf(product))
      return selected.some((value) => product[group.key].includes(value))
    })
  })

  const sorters = {
    default: (a, b) => Number(b.bestSeller) - Number(a.bestSeller),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'name-asc': (a, b) => a.name.localeCompare(b.name),
  }
  if (sorters[query.sort]) items = [...items].sort(sorters[query.sort])

  const start = (query.page - 1) * PAGE_SIZE
  return {
    items: items.slice(start, start + PAGE_SIZE),
    total: items.length,
    page: query.page,
    pageSize: PAGE_SIZE,
    facets: computeFacets(),
  }
}

async function getApiProducts(query) {
  const params = {
    sort: query.sort,
    page: query.page,
    limit: PAGE_SIZE,
  }
  if (query.search.trim()) params.search = query.search.trim()
  if (query.category !== 'all') params.category = query.category
  if (query.minPrice) params.minPrice = query.minPrice
  if (query.maxPrice) params.maxPrice = query.maxPrice
  FILTER_GROUPS.forEach((group) => {
    if (query[group.key].length) params[group.key] = query[group.key].join(',')
  })
  if (Array.isArray(query.size) && query.size.length) {
    params.size = query.size.join(',')
  }
  try {
    const { data } = await api.get('/products', { params })
    const result = data.data
    let items = result.items.map((item) => ({ ...item, image: resolveImage(item.image) }))
    if (query.sort === 'default') {
      const isBest = (item) =>
        Boolean(item?.bestSeller ?? item?.isBestSeller ?? item?.best_seller)
      items = [...items].sort((a, b) => Number(isBest(b)) - Number(isBest(a)))
    }
    return {
      ...result,
      items,
    }
  } catch (error) {
    throw toApiError(error)
  }
}

export const getProducts = USE_MOCK ? getMockProducts : getApiProducts

export async function getProductById(id) {
  if (USE_MOCK) return allProducts.find((product) => product.id === id) ?? null

  try {
    // TODO: Confirm the product-detail endpoint contract with the backend team.
    const { data } = await api.get(`/products/${encodeURIComponent(id)}`)
    const product = data.data?.item ?? data.data
    return {
      ...product,
      image: resolveImage(product.image),
      // galeri: kunci aset / URL -> URL yang bisa ditampilkan
      images: (product.images ?? []).map(resolveImage).filter(Boolean),
    }
  } catch (error) {
    const apiError = toApiError(error)
    if (apiError.status === 404) return null
    throw apiError
  }
}
/** Ulasan asli dari backend: { summary: { average, count, distribution }, items, canReview } */
export async function getProductReviews(id, page = 1) {
  if (USE_MOCK) return null
  try {
    const { data } = await api.get(`/products/${encodeURIComponent(id)}/reviews`, { params: { page, limit: 5 } })
    return data.data
  } catch (error) {
    throw toApiError(error)
  }
}

export async function createProductReview(id, { rating, comment }) {
  try {
    const { data } = await api.post(`/products/${encodeURIComponent(id)}/reviews`, { rating, comment })
    return data.data
  } catch (error) {
    throw toApiError(error)
  }
}
