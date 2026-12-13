import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import logo from '../../assets/logo.png'
import { GradientButton } from '../../components/auth/AuthFields'
import {
  AdminCard,
  AdminInfoRow,
  AdminNotice,
  AdminStatusBadge,
} from '../../components/admin/AdminOrderUI'
import { getAdminReceiptData, downloadAdminReceiptPdf } from '../../services/adminReceipt'
import { formatRupiah } from '../../utils/format'

export default function AdminOrderReceiptPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')
  const [downloadSuccess, setDownloadSuccess] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    getAdminReceiptData(id)
      .then((receipt) => {
        if (active) setOrder(receipt)
      })
      .catch((error) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Struk gagal dimuat.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  async function handleDownload() {
    setDownloading(true)
    setDownloadError('')
    setDownloadSuccess('')
    try {
      await downloadAdminReceiptPdf(id)
      setDownloadSuccess('Struk PDF berhasil diunduh.')
    } catch (error) {
      console.error('Unable to download the admin order receipt PDF.', error)
      setDownloadError(
        error instanceof Error
          ? error.message
          : 'Struk PDF tidak dapat diunduh.'
      )
    } finally {
      setDownloading(false)
    }
  }

  if (!order) {
    return (
      <div className="space-y-4">
        {loading ? (
          <p className="text-sm text-neutral-600" role="status">Memuat struk...</p>
        ) : (
          <AdminNotice message={loadError || 'Struk tidak ditemukan.'} />
        )}
        <Link
          to={`/admin/pesanan/${id}`}
          className="inline-flex rounded-full border border-spring-green px-4 py-2 text-sm font-semibold text-brand-green hover:bg-sage"
        >
          Kembali ke Pesanan
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link
            to={`/admin/pesanan/${id}`}
            className="text-sm font-semibold text-brand-green hover:text-raspberry hover:underline"
          >
            ← Detail Pesanan
          </Link>
          <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-brand-green">
            Bukti pembayaran
          </p>
          <h1 className="mt-1 font-display text-3xl italic text-raspberry">
            Struk Digital
          </h1>
          <p className="mt-1 break-all text-sm text-neutral-600">{order.id}</p>
        </div>
        <AdminStatusBadge status="Terbit" />
      </header>

      <AdminNotice message={loadError} />
      <AdminNotice message={downloadError} />
      <AdminNotice message={downloadSuccess} tone="success" />

      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]">
        <AdminCard className="p-4 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-moss pb-4">
            <div className="flex min-w-0 items-center gap-3">
              <img src={logo} alt="by.Ficlo" className="h-12 w-auto max-w-24 object-contain" />
              <div>
                <p className="font-display text-xl font-bold italic text-raspberry">
                  by.ficlo
                </p>
                <p className="mt-1 text-xs text-neutral-600">
                  Florist &amp; Dekorasi · Cimanggis, Depok
                </p>
              </div>
            </div>
            <span className="rounded-full bg-sage px-3 py-1.5 text-xs font-bold text-brand-green">
              LUNAS
            </span>
          </div>

          <dl className="mt-3 border-b border-moss pb-3">
            <AdminInfoRow label="No. struk" value={order.id} />
            <AdminInfoRow
              label="Tanggal terbit"
              value={order.verifiedAt ?? 'Pembayaran terverifikasi'}
            />
            <AdminInfoRow label="Pelanggan" value={order.customer} />
            <AdminInfoRow label="Metode pembayaran" value={order.paymentMethod} />
            <AdminInfoRow label="Diverifikasi oleh" value="Admin by.Ficlo" />
          </dl>

          <div className="mt-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-green">
              Item pesanan
            </h2>
            <div className="mt-2 overflow-hidden rounded-xl border border-moss">
              <table className="w-full table-fixed text-left text-xs">
                <thead className="bg-ivory text-neutral-600">
                  <tr>
                    <th className="w-[42%] px-2 py-2 font-semibold sm:px-3">Item</th>
                    <th className="w-[12%] px-1 py-2 text-center font-semibold">Jml</th>
                    <th className="w-[22%] px-1 py-2 text-right font-semibold">Harga</th>
                    <th className="w-[24%] px-2 py-2 text-right font-semibold sm:px-3">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-moss">
                  {order.items.map((item, index) => (
                    <tr key={`${item.name}-${index}`}>
                      <td className="break-words px-2 py-3 text-neutral-800 sm:px-3">
                        <span className="font-semibold">{item.name}</span>
                        <span className="mt-1 block text-[10px] text-neutral-500">
                          {item.variant}
                        </span>
                      </td>
                      <td className="px-1 py-3 text-center text-neutral-700">
                        {item.quantity}
                      </td>
                      <td className="break-all px-1 py-3 text-right text-neutral-700">
                        {formatRupiah(item.unitPrice)}
                      </td>
                      <td className="break-all px-2 py-3 text-right font-semibold text-neutral-900 sm:px-3">
                        {formatRupiah(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <dl className="mt-3 border-b border-moss pb-3">
            <AdminInfoRow label="Subtotal produk" value={formatRupiah(order.subtotal)} />
            <AdminInfoRow
              label={`Ongkir (${order.shippingZone})`}
              value={formatRupiah(order.shipping)}
            />
            <AdminInfoRow
              label="Jasa rangkai"
              value={formatRupiah(order.arrangementFee)}
            />
            <AdminInfoRow label="Kode unik" value={formatRupiah(order.uniqueCode)} />
          </dl>
          <div className="flex items-center justify-between gap-3 pt-3">
            <p className="text-sm font-bold text-neutral-900">Total dibayar</p>
            <p className="text-lg font-bold text-raspberry">
              {formatRupiah(order.totalAmount)}
            </p>
          </div>
          <p className="mt-6 text-center text-xs leading-5 text-neutral-500">
            Terima kasih telah memesan di by.ficlo.
            <br />
            Struk digital ini sah tanpa tanda tangan.
          </p>
        </AdminCard>

        <aside className="space-y-4">
          <AdminCard title="Tindakan">
            <p className="text-sm leading-6 text-neutral-600">
              Struk diterbitkan setelah pembayaran diverifikasi. Unduh salinan PDF
              untuk arsip pesanan.
            </p>
            <div className="mt-4">
              <GradientButton
                type="button"
                loading={downloading}
                loadingText="Menyiapkan PDF..."
                onClick={handleDownload}
              >
                Unduh PDF
              </GradientButton>
            </div>
            <Link
              to={`/admin/pesanan/${id}`}
              className="mt-3 flex h-11 w-full items-center justify-center rounded-xl border border-spring-green px-4 text-sm font-semibold text-brand-green transition hover:bg-sage"
            >
              Kembali ke Detail Pesanan
            </Link>
          </AdminCard>

          <AdminCard title="Status struk">
            <dl>
              <AdminInfoRow label="Status" value="Terbit" />
              <AdminInfoRow
                label="Terbit pada"
                value={order.verifiedAt ?? 'Pembayaran terverifikasi'}
              />
              <AdminInfoRow label="Format" value={`PDF · ${order.id}`} />
            </dl>
          </AdminCard>
        </aside>
      </div>
    </div>
  )
}
