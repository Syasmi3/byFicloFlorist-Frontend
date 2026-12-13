import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FormAlert, GradientButton } from '../../components/auth/AuthFields'
import {
  AdminCard,
  AdminInfoRow,
  AdminNotice,
  AdminStatusBadge,
} from '../../components/admin/AdminOrderUI'
import { isAdminOrderReceiptAvailable, useAdminOrders } from '../../components/admin/adminOrderStore'
import { getOrderPaymentProof } from '../../services/adminOrderService'
import { formatRupiah } from '../../utils/format'

function PaymentProof({ proof, loading, error }) {
  if (loading) {
    return <p className="text-sm text-neutral-600">Memuat bukti pembayaran...</p>
  }
  if (error) return <AdminNotice message={error} />
  if (!proof) {
    return (
      <div className="rounded-xl bg-ivory px-4 py-5 text-sm text-neutral-600">
        Bukti pembayaran belum tersedia.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-moss bg-ivory p-2">
      {proof.type === 'application/pdf' ? (
        <iframe title="Bukti pembayaran" src={proof.url} className="h-[520px] w-full rounded-lg" />
      ) : proof.type.startsWith('image/') ? (
        <img src={proof.url} alt="Bukti pembayaran" className="mx-auto max-h-[520px] max-w-full rounded-lg object-contain" />
      ) : (
        <a href={proof.url} target="_blank" rel="noreferrer" className="p-3 text-sm font-semibold text-brand-green underline">
          Buka bukti pembayaran
        </a>
      )}
    </div>
  )
}

export default function AdminOrderDetailPage() {
  const { id } = useParams()
  const {
    selectedOrder,
    detailLoading,
    detailError,
    loadOrder,
    transitionOrder,
  } = useAdminOrders()
  const order = selectedOrder?.resourceId === id ? selectedOrder : null
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [rejectionOpen, setRejectionOpen] = useState(false)
  const [reasonCode, setReasonCode] = useState('amount_mismatch')
  const [rejectionNote, setRejectionNote] = useState('')
  const [courierNote, setCourierNote] = useState('')
  const [proof, setProof] = useState(null)
  const [proofLoading, setProofLoading] = useState(false)
  const [proofError, setProofError] = useState('')

  useEffect(() => {
    let active = true
    let proofUrl

    async function loadOrderAndProof() {
      setProof(null)
      setProofError('')
      setProofLoading(false)
      const currentOrder = await loadOrder(id)
      if (!active || !currentOrder) return
      if (!['Menunggu Verifikasi', 'Diproses', 'Dikirim', 'Selesai', 'Ditolak'].includes(currentOrder.status)) return

      setProofLoading(true)
      try {
        const blob = await getOrderPaymentProof(currentOrder.resourceId)
        if (!active) return
        proofUrl = URL.createObjectURL(blob)
        setProof({ url: proofUrl, type: blob.type })
      } catch (error) {
        if (active) setProofError(error instanceof Error ? error.message : 'Bukti pembayaran gagal dimuat.')
      } finally {
        if (active) setProofLoading(false)
      }
    }

    loadOrderAndProof()
    return () => {
      active = false
      if (proofUrl) URL.revokeObjectURL(proofUrl)
    }
  }, [id, loadOrder])

  async function applyTransition(nextStatus, details = {}) {
    setActionError('')
    setSuccessMessage('')
    setActionLoading(true)
    try {
      await transitionOrder(id, nextStatus, details)
      setSuccessMessage(`Status pesanan berhasil diubah menjadi ${nextStatus}.`)
      setRejectionOpen(false)
      setRejectionNote('')
      setCourierNote('')
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Perubahan pesanan gagal.')
    } finally {
      setActionLoading(false)
    }
  }

  if (!order) {
    return (
      <div className="space-y-4">
        {detailLoading ? (
          <p className="text-sm text-neutral-600" role="status">Memuat detail pesanan...</p>
        ) : (
          <AdminNotice message={detailError || 'Pesanan tidak ditemukan.'} />
        )}
        <Link
          to="/admin/pesanan"
          className="inline-flex rounded-full border border-spring-green px-4 py-2 text-sm font-semibold text-brand-green hover:bg-sage"
        >
          Kembali ke Pesanan
        </Link>
      </div>
    )
  }

  const receiptAvailable = isAdminOrderReceiptAvailable(order)

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link
            to="/admin/pesanan"
            className="text-sm font-semibold text-brand-green hover:text-raspberry hover:underline"
          >
            ← Daftar Pesanan
          </Link>
          <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-brand-green">
            Detail pesanan
          </p>
          <h1 className="mt-1 break-all font-display text-2xl italic text-raspberry sm:text-3xl">
            {order.id}
          </h1>
        </div>
        <AdminStatusBadge status={order.status} />
      </header>

      <AdminNotice message={actionError} />
      <AdminNotice message={successMessage} tone="success" />

      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.9fr)]">
        <div className="min-w-0 space-y-4">
          <AdminCard title="Item pesanan">
            <ul className="divide-y divide-moss">
              {order.items.map((item, index) => (
                <li
                  key={`${item.name}-${index}`}
                  className="flex min-w-0 items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-neutral-900">{item.name}</p>
                    <p className="mt-1 text-sm text-neutral-600">{item.variant}</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {item.quantity} × {formatRupiah(item.unitPrice)}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold text-neutral-900">
                    {formatRupiah(item.subtotal)}
                  </p>
                </li>
              ))}
            </ul>
          </AdminCard>

          <AdminCard title="Rincian biaya">
            <dl className="divide-y divide-moss">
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
              <AdminInfoRow
                label="Total dibayar"
                value={formatRupiah(order.totalAmount)}
                strong
              />
            </dl>
          </AdminCard>

          <AdminCard
            title="Bukti pembayaran"
            description="Pratinjau bukti pembayaran yang diunggah pelanggan."
          >
            <PaymentProof
              proof={proof}
              loading={proofLoading}
              error={proofError}
            />
          </AdminCard>

          <AdminCard title="Riwayat status">
            {order.history.length > 0 ? (
              <ol className="space-y-4">
                {order.history.map((entry, index) => (
                  <li
                    key={`${entry.status}-${entry.date}-${index}`}
                    className="relative pl-7"
                  >
                    {index < order.history.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-[-18px] left-[7px] top-4 w-px bg-moss"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1 h-4 w-4 rounded-full border-4 border-sage bg-spring-green"
                    />
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-neutral-900">
                          {entry.action}
                        </p>
                        <p className="mt-1 text-xs text-neutral-600">
                          {entry.status} · {entry.actor}
                        </p>
                        {entry.note && (
                          <p className="mt-1 text-sm text-neutral-700">
                            Catatan: {entry.note}
                          </p>
                        )}
                      </div>
                      <time className="text-xs text-neutral-500">{entry.date}</time>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-neutral-600">Belum ada riwayat status.</p>
            )}
          </AdminCard>
        </div>

        <aside className="min-w-0 space-y-4">
          <AdminCard title="Informasi pelanggan">
            <dl>
              <AdminInfoRow label="Nama" value={order.customer} />
              <AdminInfoRow label="Nomor telepon" value={order.phone} />
              <AdminInfoRow label="Alamat" value={order.address} />
              <AdminInfoRow label="Tanggal pesan" value={order.date} />
              <AdminInfoRow label="Metode bayar" value={order.paymentMethod} />
              {order.customerNote && (
                <AdminInfoRow label="Catatan pelanggan" value={order.customerNote} />
              )}
            </dl>
          </AdminCard>

          <AdminCard title="Tindakan pesanan">
            <div className="space-y-3">
              {order.status === 'Menunggu Verifikasi' && (
                <>
                  <p className="text-sm leading-6 text-neutral-600">
                    Pastikan nominal bukti sesuai dengan total pesanan sebelum verifikasi.
                  </p>
                  <GradientButton
                    type="button"
                    loading={actionLoading}
                    loadingText="Memverifikasi..."
                    onClick={() => applyTransition('Diproses')}
                  >
                    Verifikasi Pembayaran
                  </GradientButton>
                  <button
                    type="button"
                    onClick={() => {
                      setActionError('')
                      setRejectionOpen(true)
                    }}
                    className="h-11 w-full rounded-xl border border-raspberry/40 px-4 text-sm font-semibold text-raspberry transition hover:bg-blush"
                  >
                    Tolak Pembayaran
                  </button>
                </>
              )}

              {order.status === 'Diproses' && (
                <form
                  onSubmit={(event) => {
                    event.preventDefault()
                    applyTransition('Dikirim', { courierNote })
                  }}
                  className="space-y-3"
                >
                  <label
                    htmlFor="courier-note"
                    className="block text-sm font-semibold text-neutral-800"
                  >
                    Catatan kurir
                  </label>
                  <textarea
                    id="courier-note"
                    required
                    value={courierNote}
                    onChange={(event) => setCourierNote(event.target.value)}
                    placeholder="Masukkan nama kurir atau nomor resi"
                    rows={3}
                    className="w-full resize-y rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-spring-green focus:ring-2 focus:ring-spring-green/30"
                  />
                  <GradientButton type="submit" loading={actionLoading} loadingText="Memperbarui...">
                    Ubah ke Dikirim
                  </GradientButton>
                </form>
              )}

              {order.status === 'Dikirim' && (
                <>
                  <p className="text-sm leading-6 text-neutral-600">
                    Tandai selesai setelah pesanan diterima pelanggan.
                  </p>
                  <GradientButton
                    type="button"
                    loading={actionLoading}
                    loadingText="Memperbarui..."
                    onClick={() => applyTransition('Selesai')}
                  >
                    Tandai Selesai
                  </GradientButton>
                </>
              )}

              {receiptAvailable && (
                <Link
                  to={`/admin/pesanan/${order.resourceId || order.id}/struk`}
                  className="flex h-11 w-full items-center justify-center rounded-xl border border-spring-green px-4 text-sm font-semibold text-brand-green transition hover:bg-sage"
                >
                  Lihat Struk Digital
                </Link>
              )}

              {!['Menunggu Verifikasi', 'Diproses', 'Dikirim'].includes(order.status) && (
                <p className="text-sm leading-6 text-neutral-600">
                  Tidak ada tindakan lanjutan untuk status pesanan ini.
                </p>
              )}

              {order.rejectionReason && (
                <div className="rounded-xl bg-blush px-4 py-3">
                  <p className="text-xs font-semibold text-raspberry">Alasan penolakan</p>
                  <p className="mt-1 text-sm text-neutral-800">{order.rejectionReason}</p>
                </div>
              )}
            </div>
          </AdminCard>
        </aside>
      </div>

      {rejectionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-order-title"
            className="w-full max-w-lg rounded-2xl border border-moss bg-white p-5 shadow-lg sm:p-6"
          >
            <h2
              id="reject-order-title"
              className="font-display text-xl font-bold italic text-raspberry"
            >
              Tolak pembayaran
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-600">
              Alasan penolakan akan dicatat pada riwayat pesanan.
            </p>
            <form
              className="mt-4 space-y-4"
              onSubmit={(event) => {
                event.preventDefault()
                applyTransition('Ditolak', { reasonCode, note: rejectionNote })
              }}
            >
              <label
                htmlFor="rejection-reason-code"
                className="block text-sm font-semibold text-neutral-800"
              >
                Kode alasan <span className="text-raspberry">*</span>
              </label>
              <select
                id="rejection-reason-code"
                required
                value={reasonCode}
                onChange={(event) => setReasonCode(event.target.value)}
                className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-4 text-sm text-neutral-900 outline-none focus:border-spring-green focus:ring-2 focus:ring-spring-green/30"
              >
                <option value="amount_mismatch">Nominal tidak sesuai</option>
                <option value="unreadable">Bukti tidak terbaca</option>
                <option value="wrong_account">Rekening tujuan salah</option>
                <option value="invalid">Bukti tidak valid</option>
                <option value="other">Lainnya</option>
              </select>
              <label
                htmlFor="rejection-reason"
                className="block text-sm font-semibold text-neutral-800"
              >
                Catatan
              </label>
              <textarea
                id="rejection-reason"
                autoFocus
                value={rejectionNote}
                onChange={(event) => setRejectionNote(event.target.value)}
                placeholder="Catatan tambahan"
                rows={4}
                className="w-full resize-y rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-spring-green focus:ring-2 focus:ring-spring-green/30"
              />
              <FormAlert message={actionError} />
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setRejectionOpen(false)}
                  className="h-11 rounded-xl border border-moss px-5 text-sm font-semibold text-neutral-700 hover:bg-ivory"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="h-11 rounded-xl bg-raspberry px-5 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionLoading ? 'Mengirim...' : 'Tolak Pesanan'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
