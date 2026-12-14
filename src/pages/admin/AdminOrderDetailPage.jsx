import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AdminBanner,
  AdminCard,
  AdminInfoRow,
  AdminModal,
  AdminNotice,
  AdminPageTitle,
  AdminStatusBadge,
  AdminToast,
  ProductThumb,
  adminButton,
} from '../../components/admin/AdminOrderUI'
import { isAdminOrderReceiptAvailable, useAdminOrders } from '../../components/admin/adminOrderStore'
import {
  formatDate,
  formatDateTime,
  formatFileSize,
  formatShortDate,
  formatShortDateTime,
  formatTime,
  getAdminSettings,
  getOrderPaymentProof,
  statusLabel,
} from '../../services/adminOrderService'
import { downloadAdminReceiptPdf, emailAdminReceipt } from '../../services/adminReceipt'
import { formatRupiah } from '../../utils/format'

const FLOW = ['pending_payment', 'awaiting_verification', 'processing', 'shipped', 'completed']
const FAILED = { expired: 1, cancelled: 1, rejected: 2 } // berapa langkah alur yang sudah dilewati

const REJECT_FALLBACK = [
  { value: 'amount_mismatch', label: 'Nominal tidak sesuai' },
  { value: 'unreadable', label: 'Bukti buram / tidak terbaca' },
  { value: 'wrong_account', label: 'Rekening tujuan salah' },
  { value: 'invalid', label: 'Bukti tidak valid' },
  { value: 'other', label: 'Lainnya' },
]

const PROOF_STATUSES = ['awaiting_verification', 'processing', 'shipped', 'completed', 'rejected']

/* ------------------------------------------------------------ potongan UI */

function StatusChips({ code }) {
  let chips
  if (code in FAILED) {
    chips = [
      ...FLOW.slice(0, FAILED[code]).map((s) => ({ label: statusLabel(s), state: 'done' })),
      { label: statusLabel(code), state: 'failed' },
    ]
  } else {
    const index = FLOW.indexOf(code)
    chips = FLOW.map((s, i) => ({
      label: statusLabel(s),
      state: i < index || code === 'completed' ? 'done' : i === index ? 'current' : 'todo',
    }))
  }
  const styles = {
    done: 'bg-spring-green text-white',
    current: 'border-2 border-raspberry bg-blush text-raspberry',
    failed: 'bg-[#B5352F] text-white',
    todo: 'bg-[#F4F1EC] text-neutral-500',
  }
  return (
    <ol className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <li key={chip.label} className={`rounded-full px-4 py-1 text-sm ${styles[chip.state]}`}>
          {chip.label}
        </li>
      ))}
    </ol>
  )
}

function Timeline({ entries, createdAt }) {
  if (!entries.length) return <p className="text-sm text-neutral-600">Belum ada riwayat status.</p>
  const createdDay = formatDate(createdAt)
  return (
    <ol className="space-y-4">
      {entries.map((entry, index) => {
        const title = entry.note.includes('·') || entry.note.includes(entry.statusLabel)
          ? entry.note
          : [entry.note, entry.statusLabel].filter(Boolean).join(' · ')
        const otherDay = formatDate(entry.at) !== createdDay
        return (
          <li key={`${entry.status}-${entry.at}-${index}`} className="grid grid-cols-[56px_minmax(0,1fr)] gap-3">
            <time className="pt-0.5 text-[15px] text-neutral-500">{formatTime(entry.at)}</time>
            <div>
              <p className="text-[17px] text-neutral-900">{title}</p>
              <p className="text-sm text-neutral-500">
                oleh {entry.actor || 'sistem'}
                {otherDay ? ` · ${formatShortDate(entry.at)}` : ''}
              </p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function PaymentProofBox({ order, proof, proofError, onOpen }) {
  const payment = order.payment
  if (!payment) {
    return (
      <div className="flex h-52 flex-col items-center justify-center rounded-3xl bg-blush text-center">
        <p className="text-lg text-raspberry">Belum ada bukti bayar</p>
        <p className="text-sm text-neutral-600">
          {order.statusCode === 'pending_payment' ? 'Menunggu pelanggan mengunggah' : 'Pelanggan tidak mengunggah bukti'}
        </p>
      </div>
    )
  }
  const isImage = proof?.type?.startsWith('image/')
  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={!proof}
      className="relative flex h-52 w-full flex-col items-center justify-center overflow-hidden rounded-3xl bg-blush text-center transition hover:brightness-95 disabled:cursor-default"
    >
      {isImage && <img src={proof.url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />}
      <span className="relative text-lg text-raspberry">{payment.file?.name || 'bukti-transfer'}</span>
      <span className="relative text-sm text-neutral-600">
        {proofError ? proofError : proof ? 'Klik untuk memperbesar' : 'Memuat bukti...'}
      </span>
    </button>
  )
}

/* ------------------------------------------------------------- halaman */

function bannerFor(order) {
  const cutoff = Number.isFinite(Number(order.cutoffHour)) ? `${String(order.cutoffHour).padStart(2, '0')}.00` : '—'
  switch (order.statusCode) {
    case 'pending_payment':
      return {
        tone: 'warning',
        text: `Belum ada bukti bayar. Pesanan kedaluwarsa otomatis bila lewat batas bayar 24 jam${
          order.paymentDeadline ? ` (${formatDateTime(order.paymentDeadline)} WIB)` : ''
        }.`,
      }
    case 'awaiting_verification':
      return {
        tone: 'warning',
        text: `Cut-off pesanan hari ini ${cutoff} WIB. Bukti bayar menunggu diperiksa sejak ${formatTime(order.payment?.uploadedAt)} WIB.`,
      }
    case 'processing':
      return {
        tone: 'success',
        text: `Pembayaran terverifikasi ${formatShortDateTime(order.paidAt)} WIB. Struk digital sudah terbit dan pelanggan sudah diberi tahu.`,
      }
    case 'shipped':
      return {
        tone: 'success',
        text: `Pesanan sedang dikirim sejak ${formatShortDateTime(order.shippedAt)} WIB. Tandai selesai setelah pelanggan menerima pesanan.`,
      }
    case 'completed':
      return { tone: 'success', text: `Pesanan selesai ${formatShortDateTime(order.completedAt)} WIB dan sudah dihitung di Laporan penjualan.` }
    case 'expired':
      return {
        tone: 'danger',
        text: 'Pesanan kedaluwarsa otomatis karena bukti bayar tidak diunggah dalam 24 jam. Stok sudah dikembalikan ke inventaris.',
      }
    case 'rejected':
      return {
        tone: 'danger',
        text: `Pembayaran ditolak (${order.payment?.rejectReason ?? 'alasan tidak tercatat'}). Stok dikembalikan ke inventaris dan pelanggan bisa mengunggah ulang bukti bayar${
          order.paymentDeadline ? ` sampai ${formatDateTime(order.paymentDeadline)} WIB` : ''
        }.`,
      }
    case 'cancelled':
      return { tone: 'danger', text: 'Pesanan dibatalkan. Stok sudah dikembalikan ke inventaris.' }
    default:
      return null
  }
}

export default function AdminOrderDetailPage() {
  const { id } = useParams()
  const { selectedOrder, detailLoading, detailError, loadOrder, transitionOrder } = useAdminOrders()
  const order = selectedOrder?.resourceId === id ? selectedOrder : null

  const [bank, setBank] = useState(null)
  const [proof, setProof] = useState(null)
  const [proofError, setProofError] = useState('')
  const [proofOpen, setProofOpen] = useState(false)
  const [modal, setModal] = useState(null) // 'verify' | 'reject'
  const [reasonCode, setReasonCode] = useState('amount_mismatch')
  const [rejectNote, setRejectNote] = useState('')
  const [rejectTried, setRejectTried] = useState(false)
  const [courierNote, setCourierNote] = useState('')
  const [busy, setBusy] = useState('')
  const [toast, setToast] = useState(null)
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    getAdminSettings().then(setBank).catch(() => {})
  }, [])

  useEffect(() => {
    loadOrder(id)
  }, [id, loadOrder])

  // Muat file bukti bayar (gambar / PDF) setiap kali pesanan atau unggahan berganti.
  const proofKey = order?.payment?.uploadedAt
  const statusCode = order?.statusCode
  useEffect(() => {
    if (!proofKey || !PROOF_STATUSES.includes(statusCode)) return undefined
    let active = true
    let url
    setProof(null)
    setProofError('')
    getOrderPaymentProof(id)
      .then((blob) => {
        if (!active) return
        url = URL.createObjectURL(blob)
        setProof({ url, type: blob.type })
      })
      .catch((error) => active && setProofError(error.message))
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [id, proofKey, statusCode])

  useEffect(() => {
    if (order) setCourierNote(order.courierNote)
  }, [order])

  async function run(nextStatus, details, success) {
    setBusy(nextStatus)
    try {
      const updated = await transitionOrder(id, nextStatus, details)
      setModal(null)
      setToast({ tone: 'success', ...success(updated) })
    } catch (error) {
      setModal(null)
      const titles = { Diproses: 'Gagal memverifikasi pembayaran', Ditolak: 'Gagal menolak pembayaran', Dikirim: 'Gagal mengubah ke Dikirim', Selesai: 'Gagal menandai selesai' }
      const offline = !error.status && /reach the server|took too long/i.test(error.message)
      setToast({
        tone: 'error',
        title: titles[nextStatus] ?? 'Tindakan gagal',
        message: offline ? 'Koneksi terputus. Periksa jaringan lalu coba lagi.' : error.message,
      })
    } finally {
      setBusy('')
    }
  }

  async function receiptAction(kind) {
    setBusy(kind)
    try {
      if (kind === 'pdf') {
        await downloadAdminReceiptPdf(id, order.number)
        setToast({ tone: 'success', title: `Struk ${order.number}.pdf berhasil diunduh` })
      } else {
        await emailAdminReceipt(id)
        setToast({ tone: 'success', title: 'Struk berhasil dikirim', message: `Struk ${order.number} dikirim ke email pelanggan.` })
      }
    } catch (error) {
      setToast({ tone: 'error', title: kind === 'pdf' ? 'Gagal mengunduh struk' : 'Gagal mengirim email', message: error.message })
    } finally {
      setBusy('')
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
        <Link to="/admin/pesanan" className="inline-flex text-[17px] text-raspberry hover:underline">← Daftar Pesanan</Link>
      </div>
    )
  }

  const banner = bannerFor(order)
  const reasons = order.rejectReasons.length ? order.rejectReasons : REJECT_FALLBACK
  const account = order.paymentInstructions
    ? `${order.paymentInstructions.bankName} ${order.paymentInstructions.accountNumber}`
    : bank ? `${bank.bankName} ${bank.accountNumber}` : '—'
  const bankName = order.paymentInstructions?.bankName ?? bank?.bankName ?? 'BCA'
  const receiptAvailable = isAdminOrderReceiptAvailable(order)
  const noteValid = rejectNote.trim().length >= 3
  const ongkirLabel = order.deliveryMethod === 'pickup' ? 'Ambil di toko' : `Ongkir${order.shippingZone ? ` (${order.shippingZone})` : ''}`

  return (
    <div className="space-y-6 pb-24">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <AdminPageTitle>Detail Pesanan</AdminPageTitle>
          <p className="mt-1 text-lg text-neutral-500">
            {order.number} · dibuat {formatDateTime(order.createdAt)} WIB
          </p>
        </div>
        <div className="flex items-center gap-4 pt-3">
          <Link to="/admin/pesanan" className="text-lg text-raspberry hover:underline">← Daftar Pesanan</Link>
          <AdminStatusBadge status={order.status} className="font-semibold" />
        </div>
      </header>

      {banner && <AdminBanner tone={banner.tone}>{banner.text}</AdminBanner>}

      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(340px,1fr)]">
        <div className="min-w-0 space-y-6">
          <AdminCard title="Item Pesanan">
            <ul className="divide-y divide-[#F3E2E6]">
              {order.items.map((item, index) => (
                <li key={`${item.name}-${index}`} className="flex items-center gap-4 py-3 first:pt-0">
                  <ProductThumb src={item.image} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-semibold text-neutral-900">{item.name}</p>
                    <p className="text-[15px] text-neutral-500">
                      {item.variant && `${item.variant} · `}
                      {formatRupiah(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-lg font-bold text-neutral-900">{formatRupiah(item.subtotal)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-3 border-t border-[#F3E2E6] pt-3">
              <AdminInfoRow label="Subtotal" value={formatRupiah(order.subtotal)} />
              {order.addOnsTotal > 0 && <AdminInfoRow label="Tambahan" value={formatRupiah(order.addOnsTotal)} />}
              {order.arrangementFee > 0 && <AdminInfoRow label="Jasa rangkai" value={formatRupiah(order.arrangementFee)} />}
              <AdminInfoRow label={ongkirLabel} value={formatRupiah(order.shipping)} />
              <AdminInfoRow label="Kode unik" value={formatRupiah(order.uniqueCode)} />
            </dl>
            <div className="mt-3 flex items-center justify-between border-t border-[#F3E2E6] pt-4 text-lg font-bold text-neutral-900">
              <span>Total transfer</span>
              <span>{formatRupiah(order.totalAmount)}</span>
            </div>
          </AdminCard>

          <AdminCard title="Riwayat Status">
            <StatusChips code={order.statusCode} />
            <div className="mt-5">
              <Timeline entries={order.timeline} createdAt={order.createdAt} />
            </div>
          </AdminCard>
        </div>

        <aside className="min-w-0 space-y-6">
          <AdminCard title="Bukti Pembayaran">
            <PaymentProofBox order={order} proof={proof} proofError={proofError} onOpen={() => setProofOpen(true)} />
            <dl className="mt-4">
              <AdminInfoRow label="Rekening tujuan" value={account} />
              <AdminInfoRow label="Nominal" value={formatRupiah(order.totalAmount)} />
              <AdminInfoRow label="Diunggah" value={order.payment ? formatDateTime(order.payment.uploadedAt) : '-'} />
              <AdminInfoRow
                label="File"
                value={order.payment ? [order.payment.file?.mime?.split('/')[1]?.toUpperCase().replace('JPEG', 'JPG'), formatFileSize(order.payment.file?.sizeBytes)].filter(Boolean).join(' · ') : '-'}
              />
              {order.payment?.senderName && <AdminInfoRow label="Nama pengirim" value={order.payment.senderName} />}
            </dl>
          </AdminCard>

          <AdminCard title="Tindakan">
            {(order.statusCode === 'awaiting_verification' || order.statusCode === 'pending_payment') && (
              <div className="space-y-4">
                <button
                  type="button"
                  disabled={order.statusCode !== 'awaiting_verification'}
                  onClick={() => setModal('verify')}
                  className={adminButton.primary}
                >
                  Verifikasi
                </button>
                <button
                  type="button"
                  disabled={order.statusCode !== 'awaiting_verification'}
                  onClick={() => {
                    setRejectNote('')
                    setRejectTried(false)
                    setReasonCode(reasons[0].value)
                    setModal('reject')
                  }}
                  className={adminButton.outlineDanger}
                >
                  Tolak
                </button>
                <p className="text-sm text-neutral-500">
                  {order.statusCode === 'awaiting_verification'
                    ? `Cocokkan nominal dengan mutasi rekening ${bankName} dulu.`
                    : 'Tombol aktif setelah pelanggan mengunggah bukti bayar.'}
                </p>
              </div>
            )}

            {order.statusCode === 'processing' && (
              <form
                className="space-y-4"
                onSubmit={(event) => {
                  event.preventDefault()
                  run('Dikirim', { courierNote: courierNote.trim() }, (u) => ({
                    title: 'Pesanan dikirim',
                    message: `${u.number} berstatus Dikirim dan pelanggan sudah diberi tahu.`,
                  }))
                }}
              >
                <label htmlFor="courier-note" className="block text-[15px] font-medium text-neutral-900">
                  Nomor resi / catatan kurir (opsional)
                </label>
                <input
                  id="courier-note"
                  value={courierNote}
                  maxLength={200}
                  onChange={(event) => setCourierNote(event.target.value)}
                  placeholder="Contoh: kurir toko atau nomor resi"
                  className="h-14 w-full rounded-2xl border border-[#F0D5DD] bg-white px-5 text-base text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-spring-green"
                />
                <button type="submit" disabled={Boolean(busy)} className={adminButton.primary}>
                  {busy === 'Dikirim' ? 'Menyimpan...' : 'Ubah ke Dikirim'}
                </button>
              </form>
            )}

            {order.statusCode === 'shipped' && (
              <div className="space-y-4">
                <label htmlFor="courier-note-ro" className="block text-[15px] font-medium text-neutral-900">Catatan kurir</label>
                <input
                  id="courier-note-ro"
                  readOnly
                  value={order.courierNote || '-'}
                  className="h-14 w-full rounded-2xl border border-[#F0D5DD] bg-white px-5 text-base text-neutral-800 outline-none"
                />
                <button
                  type="button"
                  disabled={Boolean(busy)}
                  onClick={() =>
                    run('Selesai', {}, (u) => ({ title: 'Pesanan selesai', message: `${u.number} sudah dihitung di Laporan penjualan.` }))
                  }
                  className={adminButton.primary}
                >
                  {busy === 'Selesai' ? 'Menyimpan...' : 'Tandai Selesai'}
                </button>
              </div>
            )}

            {order.statusCode === 'completed' && (
              <p className="text-[15px] text-neutral-500">Tampilan hanya-baca. Pesanan sudah selesai dan dihitung di Laporan penjualan.</p>
            )}
            {order.statusCode === 'expired' && (
              <p className="text-[15px] text-neutral-500">
                Tampilan hanya-baca. Pesanan melewati batas bayar 24 jam. Pelanggan perlu membuat pesanan baru.
              </p>
            )}
            {order.statusCode === 'rejected' && (
              <div className="space-y-2 text-[15px] text-neutral-600">
                <p>Menunggu pelanggan mengunggah ulang bukti bayar.</p>
                {order.payment?.rejectNote && (
                  <p className="rounded-2xl bg-blush px-4 py-3 text-raspberry">Catatan ke pelanggan: {order.payment.rejectNote}</p>
                )}
              </div>
            )}
            {order.statusCode === 'cancelled' && <p className="text-[15px] text-neutral-500">Tampilan hanya-baca. Pesanan dibatalkan.</p>}
          </AdminCard>

          {receiptAvailable && (
            <AdminCard title="Struk Digital">
              <p className="text-lg font-bold text-neutral-900">{order.number}</p>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <Link to={`/admin/pesanan/${order.resourceId}/struk`} className={`${adminButton.outline} px-2`}>Lihat</Link>
                <button type="button" disabled={Boolean(busy)} onClick={() => receiptAction('pdf')} className={`${adminButton.outline} px-2`}>
                  {busy === 'pdf' ? '...' : 'Unduh PDF'}
                </button>
                <button type="button" disabled={Boolean(busy)} onClick={() => receiptAction('email')} className={`${adminButton.outline} px-2`}>
                  {busy === 'email' ? '...' : 'Kirim email'}
                </button>
              </div>
            </AdminCard>
          )}

          <AdminCard title="Pelanggan">
            <dl>
              <AdminInfoRow label="Nama" value={order.customer} />
              <AdminInfoRow label="Kontak" value={order.phone} />
              <AdminInfoRow label="Alamat" value={order.deliveryMethod === 'pickup' ? 'Ambil di toko' : order.area} />
              <AdminInfoRow label="Catatan" value={order.note || (order.cardMessage ? 'Kartu ucapan' : '-')} />
              {order.cardMessage && <AdminInfoRow label="Isi kartu" value={order.cardMessage} />}
            </dl>
          </AdminCard>
        </aside>
      </div>

      {/* Modal verifikasi */}
      <AdminModal
        open={modal === 'verify'}
        title="Verifikasi pembayaran?"
        description={`Pastikan nominal sudah cocok dengan mutasi rekening ${bankName}.`}
        onClose={() => !busy && setModal(null)}
        labelledBy="verify-title"
      >
        <dl className="rounded-2xl bg-[#FCF6F3] px-6 py-4">
          <AdminInfoRow label="No. pesanan" value={order.number} />
          <AdminInfoRow label="Rekening tujuan" value={account} />
          <div className="flex items-start justify-between gap-4 py-1.5 text-[15px]">
            <dt className="text-neutral-500">Total transfer (kode unik {order.uniqueCode})</dt>
            <dd className="font-bold text-raspberry">{formatRupiah(order.totalAmount)}</dd>
          </div>
        </dl>
        <p className="mt-5 rounded-2xl bg-[#FCEFD3] px-6 py-4 text-[15px] font-medium text-[#8A5A0B]">
          Struk digital akan terbit dan pelanggan diberi tahu lewat notifikasi web dan email.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-4">
          <button type="button" disabled={Boolean(busy)} onClick={() => setModal(null)} className={adminButton.outlineDanger}>Batal</button>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() =>
              run('Diproses', {}, (u) => ({
                title: 'Pembayaran diverifikasi',
                message: `Struk ${u.number} terbit dan pelanggan sudah diberi tahu.`,
              }))
            }
            className={adminButton.primary}
          >
            {busy === 'Diproses' ? 'Memverifikasi...' : 'Ya, Verifikasi'}
          </button>
        </div>
      </AdminModal>

      {/* Modal tolak */}
      <AdminModal
        open={modal === 'reject'}
        tone="danger"
        title="Tolak pembayaran?"
        description="Pelanggan akan menerima alasan penolakan dan dapat mengunggah ulang bukti bayar."
        onClose={() => !busy && setModal(null)}
        labelledBy="reject-title"
      >
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            setRejectTried(true)
            if (!noteValid) return
            run('Ditolak', { reasonCode, note: rejectNote.trim() }, (u) => ({
              title: 'Pembayaran ditolak',
              message: `${u.number}: alasan sudah dikirim ke pelanggan dan stok dikembalikan.`,
            }))
          }}
        >
          <div>
            <label htmlFor="reject-reason" className="block text-[15px] font-semibold text-neutral-900">Alasan penolakan *</label>
            <select
              id="reject-reason"
              value={reasonCode}
              onChange={(event) => setReasonCode(event.target.value)}
              className="mt-2 h-14 w-full rounded-2xl border-2 border-[#F6D3DE] bg-white px-5 text-base text-neutral-900 outline-none focus:border-raspberry"
            >
              {reasons.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
            <p className="mt-2 text-sm text-neutral-500">Pilihan: {reasons.map((r) => r.label).join(' · ')}</p>
          </div>
          <div>
            <label htmlFor="reject-note" className="block text-[15px] font-semibold text-neutral-900">Catatan untuk pelanggan * (wajib)</label>
            <textarea
              id="reject-note"
              rows={4}
              maxLength={300}
              value={rejectNote}
              onChange={(event) => setRejectNote(event.target.value)}
              placeholder={`Contoh: Nominal yang masuk ${formatRupiah(order.subtotal)}, seharusnya ${formatRupiah(order.totalAmount)} (termasuk kode unik ${order.uniqueCode}). Silakan unggah ulang bukti transfer.`}
              aria-invalid={rejectTried && !noteValid}
              className="mt-2 w-full resize-y rounded-2xl border-2 border-[#F6D3DE] bg-white px-5 py-4 text-base text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-raspberry"
            />
            {!noteValid && (
              <p className={`mt-1 text-sm ${rejectTried ? 'font-semibold' : ''} text-raspberry`}>
                Wajib diisi sebelum pembayaran bisa ditolak.
              </p>
            )}
          </div>
          <p className="rounded-2xl bg-[#FCEFD3] px-6 py-4 text-[15px] font-medium text-[#8A5A0B]">
            Stok pesanan dikembalikan ke inventaris dan pelanggan diberi tahu lewat notifikasi web dan email.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-2">
            <button type="button" disabled={Boolean(busy)} onClick={() => setModal(null)} className={adminButton.outlineDanger}>Batal</button>
            <button type="submit" disabled={Boolean(busy)} className={adminButton.danger}>
              {busy === 'Ditolak' ? 'Menolak...' : 'Tolak Pembayaran'}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Bukti bayar ukuran penuh */}
      {proofOpen && proof && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/70 p-4"
          onClick={() => setProofOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Bukti pembayaran"
        >
          {proof.type === 'application/pdf' ? (
            <iframe title="Bukti pembayaran" src={proof.url} className="h-[85vh] w-full max-w-3xl rounded-2xl bg-white" />
          ) : (
            <img src={proof.url} alt="Bukti pembayaran" className="max-h-[88vh] max-w-full rounded-2xl object-contain" />
          )}
          <button type="button" aria-label="Tutup" className="absolute right-6 top-6 text-4xl text-white">×</button>
        </div>
      )}

      <AdminToast toast={toast} onClose={closeToast} />
    </div>
  )
}
