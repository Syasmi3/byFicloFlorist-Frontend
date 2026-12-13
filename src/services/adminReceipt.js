import api, { toApiError } from './api'
import { mapAdminOrder } from './adminOrderService'

export async function getAdminReceiptData(id) {
  try {
    const { data } = await api.get(
      `/orders/${encodeURIComponent(id)}/receipt/data`
    )
    return mapAdminOrder(data.data ?? data)
  } catch (error) {
    throw toApiError(error)
  }
}

export async function downloadAdminReceiptPdf(id) {
  try {
    const { data: pdf } = await api.get(
      `/orders/${encodeURIComponent(id)}/receipt`,
      { params: { download: 1 }, responseType: 'blob' }
    )
    const url = URL.createObjectURL(pdf)
    const link = document.createElement('a')
    link.href = url
    link.download = `Struk-${id}.pdf`
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch (error) {
    throw toApiError(error)
  }
}
