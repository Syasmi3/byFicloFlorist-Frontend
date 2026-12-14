import api, { toApiError } from './api'

// Layanan admin untuk Produk dan Inventaris.
// Datanya sama dengan yang dibaca katalog dan game pelanggan (satu database),
// jadi perubahan stok di sini langsung terlihat di sisi pelanggan.
const request = async (operation) => {
  try {
    const response = await operation()
    return response.data?.data ?? response.data
  } catch (error) {
    throw toApiError(error)
  }
}

const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null))

export const adminProductService = {
  list: (params = {}) => request(() => api.get('/admin/products', { params: clean(params) })),
  create: (payload) => request(() => api.post('/admin/products', payload)),
  update: (id, payload) => request(() => api.patch(`/admin/products/${encodeURIComponent(id)}`, payload)),
  remove: (id) => request(() => api.delete(`/admin/products/${encodeURIComponent(id)}`)),
}

export const adminInventoryService = {
  list: (params = {}) => request(() => api.get('/admin/inventory', { params: clean(params) })),
  create: (payload) => request(() => api.post('/admin/inventory', payload)),
  update: (id, payload) => request(() => api.patch(`/admin/inventory/${id}`, payload)),
  adjust: (id, delta) => request(() => api.post(`/admin/inventory/${id}/adjust`, { delta })),
  remove: (id) => request(() => api.delete(`/admin/inventory/${id}`)),
}

export const PRODUCT_CATEGORIES = [
  { value: 'hand-bouquet', label: 'Hand Bouquet' },
  { value: 'bloom-box', label: 'Bloom Box' },
  { value: 'vase-arrangement', label: 'Vase Arrangement' },
  { value: 'graduation-bouquet', label: 'Buket Wisuda' },
]

export const INVENTORY_CATEGORIES = [
  'Bunga fresh',
  'Bunga artificial',
  'Bunga pengisi',
  'Daun',
  'Pembungkus',
  'Pita',
  'Aksesori',
]

export const STOCK_STATUS = {
  available: { label: 'Tersedia', className: 'bg-sage text-brand-green' },
  low: { label: 'Menipis', className: 'bg-ivory text-raspberry' },
  out: { label: 'Habis', className: 'bg-blush text-raspberry' },
}
