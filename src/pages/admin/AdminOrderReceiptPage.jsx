import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AdminCard,
  AdminInfoRow,
  AdminNotice,
  AdminPageTitle,
  AdminStatusBadge,
  AdminToast,
  adminButton,
} from '../../components/admin/AdminOrderUI'
import { formatDateTime, formatShortDateTime } from '../../services/adminOrderService'
import { downloadAdminReceiptPdf, emailAdminReceipt, getAdminReceiptData } from '../../services/adminReceipt'
import { formatRupiah } from '../../utils/format'

export default function AdminOrderReceiptPage() {
  const { id } = useParams()
  const [receipt, setReceipt] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [busy, setBusy] = useState('')
  const [toast, setToast] = useState(null)
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    getAdminReceiptData(id)
      .then((data) => active && setReceipt(data))
      .catch((error) => active && setLoadError(error.message || 'Struk gagal dimuat.'))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [id])

  async function act(kind) {
    setBusy(kind)
    try {
      if (kind === 'pdf') {
        await downloadAdminReceiptPdf(id, receipt?.receiptNumber ?? 'Struk')
        setToast({ tone: 'success', title: `Struk ${receipt?.receiptNumber ?? ''}.pdf berhasil diunduh` })
      } else {
        await emailAdminReceipt(id)
        setToast({ tone: 'success', title: 'Struk berhasil dikirim ke email pelanggan' })
      }
    } catch (error) {
      setToast({ tone: 'error', title: kind === 'pdf' ? 'Gagal mengunduh PDF' : 'Gagal mengirim email', message: error.message })
    } finally {
      setBusy('')
    }
  }

  const back = (
    <Link to={`/admin/pesanan/${id}`} className="text-lg text-raspberry hover:underline">← Detail Pesanan</Link>
  )

  if (!receipt) {
    return (
      <div className="space-y-4">
        {loading ? <p className="text-sm text-neutral-600" role="status">Memuat struk...</p> : <AdminNotice message={loadError || 'Struk tidak ditemukan.'} />}
        {back}
      </div>
    )
  }

  const s = receipt.summary ?? {}
  const shipping = s.shipping ?? {}
  const zone = [shipping.zoneName, shipping.area].filter(Boolean).join(' · ')
  const lines = [
    ['Subtotal', s.subtotal],
    ...(s.addOnsTotal ? [['Tambahan', s.addOnsTotal]] : []),
    ...(s.assemblyFee ? [['Jasa rangkai', s.assemblyFee]] : []),
    [zone ? `Ongkir (${zone})` : 'Ongkir', shipping.fee ?? 0],
    ['Kode unik', s.uniqueCode ?? 0],
  ]

  return (
    <div className="space-y-6 pb-24">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <AdminPageTitle>Struk Digital</AdminPageTitle>
          <p className="mt-1 text-lg text-neutral-500">
            {receipt.receiptNumber} · terbit {formatDateTime(receipt.issuedAt)} WIB
          </p>
        </div>
        <div className="flex items-center gap-4 pt-3">
          {back}
          <AdminStatusBadge status="Terbit" className="font-semibold" />
        </div>
      </header>

      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(340px,1fr)]">
        <AdminCard className="sm:p-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-5xl font-bold text-raspberry">by.ficlo</p>
              <p className="mt-2 text-lg text-neutral-500">Florist &amp; Dekorasi · Cimanggis, Depok</p>
            </div>
            <AdminStatusBadge status={receipt.status ?? 'LUNAS'} className="font-semibold" />
          </div>

          <dl className="mt-6 border-t border-[#F3E2E6] pt-5 text-lg">
            <AdminInfoRow label="No. struk" value={receipt.receiptNumber} />
            <AdminInfoRow label="Tanggal terbit" value={`${formatDateTime(receipt.issuedAt)} WIB`} />
            <AdminInfoRow label="Pelanggan" value={receipt.customer} />
            <AdminInfoRow label="Metode pembayaran" value={receipt.paymentMethod} />
            <AdminInfoRow label="Diverifikasi oleh" value={receipt.verifiedBy ?? '-'} />
          </dl>

          <div className="mt-5 overflow-x-auto border-t border-[#F3E2E6] pt-5">
            <table className="w-full min-w-[460px] text-left text-lg">
              <thead className="text-[17px] text-neutral-500">
                <tr>
                  <th className="pb-4 font-semibold">Item</th>
                  <th className="pb-4 text-center font-semibold">Jml</th>
                  <th className="pb-4 text-right font-semibold">Harga</th>
                  <th className="pb-4 text-right font-semibold">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {(receipt.items ?? []).map((item, index) => (
                  <tr key={`${item.name}-${index}`}>
                    <td className="py-2 text-neutral-900">
                      {item.name}
                      {(item.variantLabel || item.color) && (
                        <span className="block text-sm text-neutral-500">{[item.variantLabel, item.color].filter(Boolean).join(' · ')}</span>
                      )}
                    </td>
                    <td className="py-2 text-center text-neutral-900">{item.qty}</td>
                    <td className="py-2 text-right text-neutral-900">{formatRupiah(item.price)}</td>
                    <td className="py-2 text-right text-neutral-900">{formatRupiah(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="mt-5 border-t border-[#F3E2E6] pt-4 text-lg">
            {lines.map(([label, value]) => <AdminInfoRow key={label} label={label} value={formatRupiah(value)} />)}
          </dl>
          <div className="mt-4 flex items-center justify-between border-t border-[#F3E2E6] pt-5 text-2xl font-bold text-neutral-900">
            <span>Total dibayar</span>
            <span>{formatRupiah(s.total)}</span>
          </div>
          <p className="mt-8 text-center text-[17px] leading-7 text-neutral-500">
            Terima kasih telah memesan di by.ficlo.
            <br />
            Struk digital ini sah tanpa tanda tangan.
          </p>
        </AdminCard>

        <aside className="min-w-0 space-y-6">
          <AdminCard title="Tindakan">
            <p className="-mt-2 text-[15px] text-neutral-500">Struk terbit otomatis setelah pembayaran diverifikasi admin.</p>
            <div className="mt-5 space-y-4">
              <button type="button" disabled={Boolean(busy)} onClick={() => act('pdf')} className={adminButton.primary}>
                {busy === 'pdf' ? 'Mengunduh...' : 'Unduh PDF'}
              </button>
              <button type="button" disabled={Boolean(busy)} onClick={() => act('email')} className={adminButton.outline}>
                {busy === 'email' ? 'Mengirim...' : 'Kirim email ke pelanggan'}
              </button>
              <Link to={`/admin/pesanan/${id}`} className={adminButton.outline}>Kembali ke Detail Pesanan</Link>
            </div>
          </AdminCard>

          <AdminCard title="Status Struk">
            <dl className="text-lg">
              <AdminInfoRow label="Status" value="Terbit" />
              <AdminInfoRow label="Terbit pada" value={formatShortDateTime(receipt.issuedAt)} />
              <AdminInfoRow label="Format" value={`PDF · ${receipt.receiptNumber}`} />
            </dl>
          </AdminCard>
        </aside>
      </div>

      <AdminToast toast={toast} onClose={closeToast} />
    </div>
  )
}
