import { jsPDF } from 'jspdf'
import { formatRupiah } from '../utils/format'

export async function downloadAdminReceiptPdf(order) {
  if (!order?.id || !Array.isArray(order.items)) {
    throw new Error('Data pesanan tidak lengkap untuk membuat struk.')
  }

  const pdf = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const left = 18
  const right = pageWidth - left
  let cursor = 20

  const addText = (text, x, y, width, options = {}) => {
    const lines = pdf.splitTextToSize(String(text), width)
    pdf.setFont('helvetica', options.bold ? 'bold' : 'normal')
    pdf.setFontSize(options.size ?? 10)
    pdf.setTextColor(...(options.color ?? [81, 75, 70]))
    pdf.text(lines, x, y)
    return y + lines.length * (options.lineHeight ?? 5)
  }

  const addRule = (y) => {
    pdf.setDrawColor(225, 225, 211)
    pdf.line(left, y, right, y)
  }

  pdf.setFillColor(241, 244, 230)
  pdf.roundedRect(left, cursor, right - left, 34, 4, 4, 'F')
  cursor = addText('by.ficlo', left + 6, cursor + 11, 80, {
    bold: true,
    size: 20,
    color: [199, 58, 99],
    lineHeight: 8,
  })
  cursor = addText('Florist & Dekorasi · Cimanggis, Depok', left + 6, cursor, 130, {
    size: 9,
    color: [98, 107, 69],
  })
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(10)
  pdf.setTextColor(98, 107, 69)
  pdf.text('LUNAS', right - 6, 31, { align: 'right' })

  cursor += 8
  cursor = addText('STRUK DIGITAL', left, cursor, right - left, {
    bold: true,
    size: 15,
    color: [199, 58, 99],
    lineHeight: 8,
  })
  cursor = addText(`Nomor struk: ${order.id}`, left, cursor, right - left)
  cursor = addText(`Terbit: ${order.verifiedAt ?? 'Pembayaran terverifikasi'}`, left, cursor, right - left)
  cursor = addText(`Pelanggan: ${order.customer}`, left, cursor, right - left)
  cursor = addText(`Metode pembayaran: ${order.paymentMethod}`, left, cursor, right - left)
  cursor = addText('Diverifikasi oleh: Admin by.Ficlo', left, cursor, right - left)

  cursor += 3
  addRule(cursor)
  cursor += 8
  cursor = addText('RINCIAN PESANAN', left, cursor, right - left, {
    bold: true,
    size: 10,
    color: [98, 107, 69],
  })
  cursor += 2

  for (const item of order.items) {
    const itemLabel = `${item.name} · ${item.variant} · ${item.quantity} × ${formatRupiah(item.unitPrice)}`
    cursor = addText(itemLabel, left, cursor, right - left - 38, { size: 9 })
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(9)
    pdf.setTextColor(81, 75, 70)
    pdf.text(formatRupiah(item.subtotal), right, cursor - 5, { align: 'right' })
    cursor += 1
  }

  cursor += 3
  addRule(cursor)
  cursor += 7
  const totals = [
    ['Subtotal produk', order.subtotal],
    [`Ongkir (${order.shippingZone})`, order.shipping],
    ['Jasa rangkai', order.arrangementFee],
    ['Kode unik', order.uniqueCode],
  ]

  for (const [label, amount] of totals) {
    cursor = addText(label, left, cursor, 110, { size: 9, color: [117, 111, 105] })
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(9)
    pdf.setTextColor(81, 75, 70)
    pdf.text(formatRupiah(amount), right, cursor - 5, { align: 'right' })
  }

  cursor += 2
  addRule(cursor)
  cursor += 8
  cursor = addText('TOTAL DIBAYAR', left, cursor, 100, {
    bold: true,
    size: 12,
    color: [81, 75, 70],
    lineHeight: 7,
  })
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(12)
  pdf.setTextColor(199, 58, 99)
  pdf.text(formatRupiah(order.totalAmount), right, cursor - 6, { align: 'right' })

  cursor += 8
  addRule(cursor)
  cursor += 9
  addText(
    'Terima kasih telah memesan di by.ficlo. Struk digital ini sah tanpa tanda tangan.',
    left,
    cursor,
    right - left,
    { size: 9, color: [117, 111, 105], lineHeight: 5 }
  )

  await pdf.save(`Struk-${order.id}.pdf`, { returnPromise: true })
}
