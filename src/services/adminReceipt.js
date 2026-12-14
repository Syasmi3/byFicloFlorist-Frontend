import api, { toApiError } from './api'

const call = async (operation) => {
  try {
    return await operation()
  } catch (error) {
    throw toApiError(error)
  }
}

/** Data struk (bentuk receiptData().receipt di BE). */
export async function getAdminReceiptData(id) {
  const { data } = await call(() => api.get(`/orders/${encodeURIComponent(id)}/receipt/data`))
  return data?.data ?? data
}

export async function downloadAdminReceiptPdf(id, filename = 'Struk') {
  const { data: pdf } = await call(() =>
    api.get(`/orders/${encodeURIComponent(id)}/receipt`, { params: { download: 1 }, responseType: 'blob' })
  )
  const url = URL.createObjectURL(pdf)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.pdf`
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Kirim struk PDF ke email pelanggan. Mengembalikan pesan dari backend. */
export async function emailAdminReceipt(id) {
  const { data } = await call(() => api.post(`/orders/${encodeURIComponent(id)}/receipt/email`))
  return data?.message ?? 'Struk berhasil dikirim ke email pelanggan'
}
