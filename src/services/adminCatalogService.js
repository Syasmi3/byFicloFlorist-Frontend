import api, { toApiError } from './api'

// Layanan admin untuk Produk, Inventaris, Laporan, dan Pengaturan.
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

const fileForm = (field, file) => {
  const form = new FormData()
  form.append(field, file)
  return form
}

export const adminProductService = {
  list: (params = {}) => request(() => api.get('/admin/products', { params: clean(params) })),
  get: (id) => request(() => api.get(`/admin/products/${encodeURIComponent(id)}`)),
  create: (payload) => request(() => api.post('/admin/products', payload)),
  update: (id, payload) => request(() => api.patch(`/admin/products/${encodeURIComponent(id)}`, payload)),
  remove: (id) => request(() => api.delete(`/admin/products/${encodeURIComponent(id)}`)),
  addImage: (id, file) => request(() => api.post(`/admin/products/${encodeURIComponent(id)}/images`, fileForm('image', file))),
  removeImage: (id, index) => request(() => api.delete(`/admin/products/${encodeURIComponent(id)}/images/${index}`)),
}

export const adminInventoryService = {
  list: (params = {}) => request(() => api.get('/admin/inventory', { params: clean(params) })),
  create: (payload) => request(() => api.post('/admin/inventory', payload)),
  update: (id, payload) => request(() => api.patch(`/admin/inventory/${id}`, payload)),
  adjust: (id, delta) => request(() => api.post(`/admin/inventory/${id}/adjust`, { delta })),
  remove: (id) => request(() => api.delete(`/admin/inventory/${id}`)),
  uploadImage: (id, file) => request(() => api.post(`/admin/inventory/${id}/image`, fileForm('image', file))),
}

export const adminReportService = {
  sales: (params = {}) => request(() => api.get('/admin/reports/sales', { params: clean(params) })),
}

export const adminSettingsService = {
  get: () => request(() => api.get('/admin/settings')),
  update: (payload) => request(() => api.put('/admin/settings', payload)),
  zones: () => request(() => api.get('/admin/shipping-zones')),
  createZone: (payload) => request(() => api.post('/admin/shipping-zones', payload)),
  updateZone: (id, payload) => request(() => api.patch(`/admin/shipping-zones/${id}`, payload)),
  removeZone: (id) => request(() => api.delete(`/admin/shipping-zones/${id}`)),
  templates: () => request(() => api.get('/admin/email-templates')),
  updateTemplate: (key, payload) => request(() => api.put(`/admin/email-templates/${encodeURIComponent(key)}`, payload)),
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
  available: { label: 'Tersedia' },
  low: { label: 'Menipis' },
  out: { label: 'Habis' },
}

/** Kesalahan per kolom dari backend (Joi) -> { field: pesan } */
export const fieldErrors = (error) => error?.fields ?? {}
