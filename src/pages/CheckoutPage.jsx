import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../context/useCart'
import { useAuth } from '../context/AuthContext'
import { STORE_CONFIG } from '../config/store'
import { readOrders, saveOrders } from '../services/orderService'
import { CONTACT } from '../data/contact'
import { formatRupiah } from '../utils/format'

const MAX_SAVED_ORDERS = 50
const MAX_PROOF_SIZE = 5 * 1024 * 1024
const ACCEPTED_PROOF_TYPES = new Set(['image/jpeg', 'image/png', 'application/pdf'])

function jakartaDateParts() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date())

  return Object.fromEntries(parts.map(({ type, value }) => [type, value]))
}

function minimumOrderDate() {
  const { year, month, day, hour } = jakartaDateParts()
  const offsetDays = Number(hour) >= STORE_CONFIG.orderCutoffHour ? 1 : 0
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day) + offsetDays))
    .toISOString()
    .slice(0, 10)
}

function getUniqueTransferCode(baseAmount, orders) {
  const usedCodes = new Set(
    orders
      .filter(
        (order) =>
          order.status === 'waiting-payment' &&
          order.baseAmount === baseAmount &&
          Date.parse(order.paymentDeadlineAt) > Date.now()
      )
      .map((order) => order.uniqueCode)
  )
  const { min, max } = STORE_CONFIG.uniqueTransferCode
  const availableCodes = Array.from(
    { length: max - min + 1 },
    (_, index) => min + index
  ).filter((code) => !usedCodes.has(code))

  if (availableCodes.length === 0) {
    throw new Error('Kode unik untuk nominal ini sedang penuh. Coba beberapa saat lagi.')
  }
  return availableCodes[Math.floor(Math.random() * availableCodes.length)]
}

function isValidPhone(value) {
  const compact = value.replace(/[\s()-]/g, '')
  return /^\+?\d{8,15}$/.test(compact)
}

function formatOrderDate(value) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(`${value}T12:00:00+07:00`))
}

function formatDeadline(value) {
  return `${new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(value))} WIB`
}

function formatCountdown(milliseconds) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000))
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const time = [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':')
  return days > 0 ? `${days} hari ${time}` : time
}

function CheckoutProgress({ activeStep }) {
  const steps = ['Detail Pesanan', 'Pembayaran', 'Selesai']

  return (
    <ol aria-label="Tahap pemesanan" className="mx-auto flex w-full max-w-[560px] items-center justify-center">
      {steps.map((label, index) => {
        const step = index + 1
        const complete = step < activeStep
        const active = step === activeStep
        return (
          <li key={label} className="flex min-w-0 flex-1 items-center last:flex-none">
            <span className="flex items-center gap-2">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                active || complete
                  ? 'border-[#a64b62] bg-[#a64b62] text-white'
                  : 'border-[#ebe2d8] bg-white text-[#6b7355]'
              }`}>
                {complete ? '✓' : step}
              </span>
              <span className={`whitespace-nowrap text-[10px] sm:text-xs ${
                active ? 'font-semibold text-[#4b5232]' : 'text-[#6b7355]'
              }`}>
                {label}
              </span>
            </span>
            {index < steps.length - 1 && (
              <span className={`mx-2 h-px flex-1 sm:mx-4 ${
                complete ? 'bg-[#a64b62]' : 'bg-[#ebe2d8]'
              }`} />
            )}
          </li>
        )
      })}
    </ol>
  )
}

function PaymentNotice() {
  return (
    <aside className="rounded-xl border border-[#f1d7a8] bg-[#fff4e0] p-3 text-xs leading-5 text-[#78531d] sm:p-4">
      <p className="font-semibold">Periksa data pembayaran sebelum transfer</p>
      <p className="mt-1">
        Rekening dan tarif ongkir yang ditampilkan masih data contoh. Konfirmasikan
        data resmi kepada admin by.Ficlo sebelum melakukan transfer.
      </p>
    </aside>
  )
}

function OrderConfirmation({ order }) {
  const [now, setNow] = useState(() => Date.now())
  const [proofFile, setProofFile] = useState(null)
  const [proofError, setProofError] = useState('')
  const deadline = Date.parse(order.paymentDeadlineAt)
  const expired = now >= deadline
  const proofWhatsAppUrl = proofFile && !expired
    ? `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
        `Halo ${CONTACT.whatsappName}, saya ingin mengirim bukti pembayaran.\n\nNomor pesanan: ${order.id}\nTotal transfer: ${formatRupiah(order.total)}\nNama file bukti: ${proofFile.name}\n\nSaya akan melampirkan file bukti pembayaran di chat ini.`
      )}`
    : ''

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  // TODO: Connect proof upload and admin verification after backend contracts are provided.
  // The client must never mark a payment as verified.
  const handleProofChange = (event) => {
    const file = event.target.files?.[0]
    setProofError('')
    setProofFile(null)
    if (!file) return
    if (!ACCEPTED_PROOF_TYPES.has(file.type)) {
      setProofError('Pilih file JPG, PNG, atau PDF.')
      event.target.value = ''
      return
    }
    if (file.size > MAX_PROOF_SIZE) {
      setProofError('Ukuran file maksimal 5 MB.')
      event.target.value = ''
      return
    }
    setProofFile(file)
  }

  const deliveryLabel =
    order.fulfillment === 'delivery'
      ? `Diantar · ${STORE_CONFIG.shippingZones.find((zone) => zone.id === order.zoneId)?.name ?? 'Zona tidak diketahui'}`
      : 'Ambil sendiri (lokasi dikonfirmasi admin)'

  return (
    <main className="min-h-[55vh] bg-ivory px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-[1188px]">
        <CheckoutProgress activeStep={2} />
        <header className="mt-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold italic text-[#4b5232] sm:text-3xl">
              Pembayaran via Transfer {STORE_CONFIG.bank.name}
            </h1>
            <p className="mt-1 text-xs text-[#6b7355] sm:text-sm">
              Transfer sesuai nominal, lalu unggah bukti pembayaranmu.
            </p>
          </div>
          <div className="rounded-xl border border-[#f0cfd7] bg-[#fdf7f8] px-4 py-2 text-right">
            <p className="text-[10px] text-[#6b7355]">Batas waktu bayar</p>
            <p className="font-display text-lg font-bold text-[#a64b62]" aria-live="polite">
              {expired ? 'Kedaluwarsa' : formatCountdown(deadline - now)}
            </p>
            <p className="text-[10px] text-[#6b7355]">{formatDeadline(order.paymentDeadlineAt)}</p>
          </div>
        </header>

        <div className="mt-4">
          <PaymentNotice />
        </div>

        <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)]">
          <div className="space-y-4">
            <section className="rounded-[16px] border border-[#ebe2d8] bg-white p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 min-w-12 items-center justify-center rounded-lg bg-[#0b64b5] px-2 text-sm font-bold text-white">
                  {STORE_CONFIG.bank.name}
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold italic text-[#4b5232]">
                    Transfer Bank {STORE_CONFIG.bank.name}
                  </h2>
                  <p className="text-xs text-[#6b7355]">Transfer manual ke rekening florist</p>
                </div>
              </div>
              <div className="mt-4 rounded-xl bg-[#f5f7ea] p-4">
                <p className="text-[10px] text-[#6b7355]">Nomor rekening</p>
                <p className="mt-1 text-xl font-bold tracking-wide text-[#4b5232]">
                  {STORE_CONFIG.bank.accountNumber}
                </p>
              </div>
              <div className="mt-2 rounded-xl bg-[#f5f7ea] p-4">
                <p className="text-[10px] text-[#6b7355]">Atas nama</p>
                <p className="mt-1 text-sm font-semibold text-[#4b5232]">
                  {STORE_CONFIG.bank.accountHolder}
                </p>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-[#f0cfd7] bg-[#fdf7f8] p-4">
                <span>
                  <span className="block text-[10px] text-[#6b7355]">Total yang harus ditransfer</span>
                  <span className="font-display text-2xl font-bold text-[#a64b62]">
                    {formatRupiah(order.total)}
                  </span>
                </span>
                <span className="rounded-lg border border-[#a64b62] px-3 py-2 text-xs font-semibold text-[#a64b62]">
                  Kode unik {String(order.uniqueCode).padStart(3, '0')}
                </span>
              </div>
              <p className="mt-3 rounded-lg bg-[#fff4e0] px-3 py-2 text-[11px] leading-5 text-[#78531d]">
                Transfer tepat sesuai nominal sampai 3 digit terakhir agar pembayaran lebih mudah diverifikasi.
              </p>
            </section>

            <section className="rounded-[16px] border border-[#ebe2d8] bg-white p-4 sm:p-5">
              <h2 className="font-display text-lg font-bold italic text-[#4b5232]">
                Cara Pembayaran
              </h2>
              <ol className="mt-3 space-y-2 text-xs leading-5 text-[#6b7355]">
                <li>1. Buka aplikasi atau ATM {STORE_CONFIG.bank.name}, lalu pilih transfer ke rekening {STORE_CONFIG.bank.name}.</li>
                <li>2. Masukkan nomor rekening dan nominal persis seperti yang tertera.</li>
                <li>3. Simpan bukti transfer, lalu unggah melalui formulir di sebelah kanan.</li>
              </ol>
            </section>
          </div>

          <div className="space-y-4">
            <section className="rounded-[16px] border border-[#ebe2d8] bg-white p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#ebe2d8] pb-3">
                <div>
                  <p className="text-[10px] text-[#6b7355]">No. Pesanan</p>
                  <p className="text-sm font-bold text-[#2e3222]">{order.id}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-[10px] font-medium ${
                  expired ? 'bg-[#f9e4ea] text-[#a64b62]' : 'bg-[#f9e4ea] text-[#a64b62]'
                }`}>
                  {expired ? 'Kedaluwarsa' : 'Menunggu Pembayaran'}
                </span>
              </div>

              <ul className="divide-y divide-[#ebe2d8]">
                {order.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 py-3">
                    {item.image && (
                      <img src={item.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#4b5232]">{item.name}</p>
                      <p className="text-[10px] text-[#6b7355]">{item.quantity} item</p>
                    </div>
                    <p className="shrink-0 text-xs font-semibold text-[#a64b62]">
                      {formatRupiah(item.price * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>
              <dl className="space-y-2 border-t border-dashed border-[#ebe2d8] pt-3 text-[11px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6b7355]">Subtotal produk</dt>
                  <dd className="font-medium text-[#2e3222]">{formatRupiah(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6b7355]">Ongkos kirim</dt>
                  <dd className="font-medium text-[#2e3222]">{formatRupiah(order.shippingFee)}</dd>
                </div>
                {order.arrangementFee > 0 && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#6b7355]">Jasa rangkai</dt>
                    <dd className="font-medium text-[#2e3222]">{formatRupiah(order.arrangementFee)}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6b7355]">Kode unik</dt>
                  <dd className="font-medium text-[#2e3222]">{formatRupiah(order.uniqueCode)}</dd>
                </div>
              </dl>

              <dl className="mt-3 space-y-2 border-t border-dashed border-[#ebe2d8] pt-3 text-[11px]">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6b7355]">Pemesan</dt>
                  <dd className="text-right font-medium text-[#2e3222]">{order.customerName} · {order.phone}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6b7355]">Jadwal</dt>
                  <dd className="text-right font-medium text-[#2e3222]">{formatOrderDate(order.deliveryDate)}</dd>
                </div>
                {order.fulfillment === 'delivery' && (
                  <div className="flex justify-between gap-3">
                    <dt className="shrink-0 text-[#6b7355]">Alamat</dt>
                    <dd className="text-right font-medium text-[#2e3222]">{order.address}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <dt className="text-[#6b7355]">Metode</dt>
                  <dd className="text-right font-medium text-[#2e3222]">{deliveryLabel}</dd>
                </div>
              </dl>

              <div className="mt-3 flex justify-between gap-3 border-t border-[#ebe2d8] pt-3">
                <span className="text-xs font-semibold text-[#2e3222]">Total bayar</span>
                <span className="font-display text-xl font-bold text-[#a64b62]">
                  {formatRupiah(order.total)}
                </span>
              </div>
            </section>

            <section className="rounded-[16px] border border-[#ebe2d8] bg-white p-4 sm:p-5">
              <h2 className="font-display text-lg font-bold italic text-[#4b5232]">
                Unggah Bukti Transfer
              </h2>
              <label
                htmlFor="payment-proof"
                className={`mt-3 flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#d9b5bf] bg-[#fdf7f8] p-4 text-center ${
                  expired ? 'cursor-not-allowed opacity-50' : ''
                }`}
              >
                <span className="text-xs font-semibold text-[#4b5232]">
                  Tarik & lepas foto bukti transfer di sini
                </span>
                <span className="mt-1 text-[10px] text-[#6b7355]">JPG, PNG, atau PDF · maksimal 5 MB</span>
                <span className="mt-3 rounded-lg border border-[#5b6540] bg-white px-4 py-2 text-xs font-medium text-[#4b5232]">
                  Pilih File
                </span>
                <input
                  id="payment-proof"
                  name="paymentProof"
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  disabled={expired}
                  onChange={handleProofChange}
                  className="sr-only"
                />
              </label>
              {proofFile && (
                <p role="status" className="mt-2 text-xs text-[#4b5232]">
                  File dipilih: {proofFile.name}
                </p>
              )}
              {proofError && (
                <p role="alert" className="mt-2 text-xs text-raspberry">{proofError}</p>
              )}
              <a
                href={proofWhatsAppUrl || undefined}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!proofWhatsAppUrl}
                onClick={(event) => {
                  if (!proofWhatsAppUrl) event.preventDefault()
                }}
                className={`mt-3 flex min-h-11 items-center justify-center rounded-lg px-4 text-center text-xs font-semibold text-white transition ${
                  proofWhatsAppUrl
                    ? 'bg-[#a64b62] hover:brightness-95'
                    : 'cursor-not-allowed bg-neutral-400'
                }`}
              >
                Kirim Bukti Pembayaran
              </a>
              <p className="mt-2 text-[10px] leading-4 text-[#6b7355]">
                {expired
                  ? 'Batas pembayaran sudah berakhir. Hubungi admin untuk bantuan.'
                  : proofFile
                    ? 'WhatsApp akan terbuka. Lampirkan file bukti secara manual di chat sebelum mengirim.'
                    : 'Pilih file bukti terlebih dahulu. File tidak diunggah otomatis ke website.'}
              </p>
            </section>
          </div>
        </div>

        <p className="mt-4 text-xs text-[#6b7355]">
          Struk digital tersedia setelah pembayaran diverifikasi admin.
        </p>
        <Link
          to="/catalog"
          className="mt-3 inline-flex min-h-10 items-center justify-center rounded-lg border border-[#5b6540] bg-white px-4 text-xs font-semibold text-[#4b5232] hover:bg-[#f5f7ea]"
        >
          Kembali ke katalog
        </Link>
      </div>
    </main>
  )
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('order')
  const { cartItems, subtotal, clearCart } = useCart()
  const { user } = useAuth()
  const orderLookup = useMemo(() => {
    if (!orderId) return { order: null, error: '' }
    try {
      const savedOrder = readOrders().find((item) => item.id === orderId)
      return {
        order: savedOrder ?? null,
        error: savedOrder ? '' : 'Pesanan tidak ditemukan di perangkat ini.',
      }
    } catch (error) {
      console.error('Pesanan gagal dibaca.', error)
      return {
        order: null,
        error: 'Data pesanan tidak dapat dibaca di perangkat ini.',
      }
    }
  }, [orderId])
  const [fulfillment, setFulfillment] = useState('delivery')
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    address: '',
    zoneId: '',
    deliveryDate: minimumOrderDate(),
    notes: '',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)
  const checkoutZone = STORE_CONFIG.shippingZones.find((zone) => zone.id === form.zoneId)
  const checkoutShippingFee =
    fulfillment === 'pickup' ? 0 : checkoutZone?.fee

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}
    const name = form.customerName.trim()
    const address = form.address.trim()
    const selectedZone = STORE_CONFIG.shippingZones.find((zone) => zone.id === form.zoneId)

    if (name.length < 2) nextErrors.customerName = 'Masukkan nama pemesan.'
    if (!isValidPhone(form.phone)) {
      nextErrors.phone = 'Masukkan nomor WhatsApp yang valid (8–15 angka).'
    }
    if (fulfillment === 'delivery' && address.length < 8) {
      nextErrors.address = 'Masukkan alamat pengantaran yang lengkap.'
    }
    if (fulfillment === 'delivery' && !selectedZone) {
      nextErrors.zoneId = 'Pilih zona pengantaran.'
    }
    if (!form.deliveryDate || form.deliveryDate < minimumOrderDate()) {
      nextErrors.deliveryDate =
        'Tanggal tidak memenuhi batas pemesanan. Pilih tanggal yang tersedia.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (cartItems.length === 0) {
      setSubmitError('Keranjang kosong. Tambahkan produk sebelum membuat pesanan.')
      return
    }
    if (cartItems.some(({ product }) => product.stock <= 0)) {
      setSubmitError('Hapus produk yang stoknya belum tersedia sebelum membuat pesanan.')
      return
    }

    setSubmitError('')
    setSaving(true)

    try {
      const items = cartItems.map(({ product, quantity }) => ({
        id: product.id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity,
      }))
      const orders = readOrders()
      const shippingFee = fulfillment === 'delivery' ? selectedZone.fee : 0
      const arrangementFee = STORE_CONFIG.arrangementFee
      const baseAmount = subtotal + shippingFee + arrangementFee
      const uniqueCode = getUniqueTransferCode(baseAmount, orders)
      const createdAt = new Date()
      const paymentDeadlineAt = new Date(
        createdAt.getTime() + STORE_CONFIG.paymentDeadlineHours * 60 * 60 * 1000
      ).toISOString()
      const dateParts = jakartaDateParts()
      const newOrder = {
        id: `ORD-${dateParts.year}${dateParts.month}${dateParts.day}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        createdAt: createdAt.toISOString(),
        paymentDeadlineAt,
        customerName: name,
        customerId: user?.id ?? null,
        customerEmail: user?.email ?? null,
        phone: form.phone.trim(),
        fulfillment,
        address: fulfillment === 'delivery' ? address : '',
        zoneId: fulfillment === 'delivery' ? selectedZone.id : '',
        deliveryDate: form.deliveryDate,
        notes: form.notes.trim(),
        items,
        subtotal,
        shippingFee,
        arrangementFee,
        baseAmount,
        uniqueCode,
        total: baseAmount + uniqueCode,
        status: 'waiting-payment',
      }

      // TODO: Replace browser storage with the backend order API; server must verify stock,
      // calculate the authoritative total/code, expire unpaid orders, and release their stock.
      saveOrders([newOrder, ...orders].slice(0, MAX_SAVED_ORDERS))
      clearCart()
      navigate(`/checkout?order=${encodeURIComponent(newOrder.id)}`, { replace: true })
    } catch (error) {
      console.error('Pesanan gagal disimpan.', error)
      setSubmitError(
        error instanceof Error && error.message.includes('Kode unik')
          ? error.message
          : 'Pesanan gagal disimpan. Periksa ruang penyimpanan lalu coba lagi.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (orderLookup.order) return <OrderConfirmation order={orderLookup.order} />

  return (
    <main className="min-h-[55vh] bg-ivory px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-[1188px]">
        <CheckoutProgress activeStep={1} />
        <header className="mb-5 mt-5 sm:mb-6">
          <Link to="/cart" className="text-[11px] font-medium text-[#6b7355] hover:text-raspberry">
            Keranjang Saya / Checkout
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold italic text-[#4b5232] sm:text-3xl">
            Detail Pesanan
          </h1>
          <p className="mt-1 text-xs text-[#6b7355] sm:text-sm">
            Periksa kembali pesananmu sebelum lanjut ke pembayaran.
          </p>
        </header>

        <PaymentNotice />

        {orderLookup.error && (
          <p role="alert" className="mt-5 border border-raspberry/30 bg-white px-4 py-3 text-sm text-raspberry">
            {orderLookup.error}
          </p>
        )}

        {cartItems.length === 0 ? (
          <section className="mt-4 rounded-[16px] border border-[#ebe2d8] bg-white px-5 py-12 text-center">
            <h2 className="font-display text-2xl font-bold italic text-[#4b5232]">
              Keranjangmu masih kosong
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Tambahkan produk ke keranjang untuk melanjutkan checkout.
            </p>
            <Link
              to="/catalog"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-raspberry px-6 font-semibold text-white"
            >
              Jelajahi katalog
            </Link>
          </section>
        ) : (
          <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-5">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="space-y-4 rounded-[16px] border border-[#ebe2d8] bg-white p-4 sm:p-5"
            >
              <section>
                <h2 className="font-display text-lg font-bold italic text-[#4b5232]">
                  Informasi pemesan
                </h2>
                <div className="mt-4 grid gap-4">
                  <label className="text-sm font-medium text-brand-green">
                    Nama pemesan
                    <input
                      name="customerName"
                      autoComplete="name"
                      value={form.customerName}
                      onChange={setField('customerName')}
                      aria-invalid={Boolean(errors.customerName)}
                      aria-describedby={errors.customerName ? 'checkout-name-error' : undefined}
                      className="mt-1.5 min-h-10 w-full rounded-lg border border-[#ebe2d8] bg-white px-3 text-sm outline-none focus:border-spring-green focus:ring-2 focus:ring-spring-green/20"
                    />
                    {errors.customerName && (
                      <span id="checkout-name-error" className="mt-1 block text-xs text-raspberry">
                        {errors.customerName}
                      </span>
                    )}
                  </label>

                  <label className="text-sm font-medium text-brand-green">
                    Nomor WhatsApp
                    <input
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="Contoh: 081234567890"
                      value={form.phone}
                      onChange={setField('phone')}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                      className="mt-1.5 min-h-10 w-full rounded-lg border border-[#ebe2d8] bg-white px-3 text-sm outline-none focus:border-spring-green focus:ring-2 focus:ring-spring-green/20"
                    />
                    {errors.phone && (
                      <span id="checkout-phone-error" className="mt-1 block text-xs text-raspberry">
                        {errors.phone}
                      </span>
                    )}
                  </label>
                </div>
              </section>

              <section className="border-t border-[#ebe2d8] pt-4">
                <h2 className="font-display text-lg font-bold italic text-[#4b5232]">
                  Pengambilan pesanan
                </h2>
                <fieldset className="mt-4">
                  <legend className="text-sm font-medium text-brand-green">Pilih metode</legend>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    {[
                      { value: 'delivery', label: 'Diantar', description: 'Ongkir sesuai zona pengantaran' },
                      { value: 'pickup', label: 'Ambil sendiri', description: 'Lokasi dikonfirmasi admin' },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${
                          fulfillment === option.value
                            ? 'border-spring-green bg-[#f5f7ea]'
                            : 'border-[#ebe2d8] bg-white'
                        }`}
                      >
                        <input
                          type="radio"
                          name="fulfillment"
                          value={option.value}
                          checked={fulfillment === option.value}
                          onChange={() => setFulfillment(option.value)}
                          className="mt-1 accent-spring-green"
                        />
                        <span>
                          <span className="block text-sm font-semibold text-brand-green">
                            {option.label}
                          </span>
                          <span className="mt-1 block text-xs leading-5 text-neutral-600">
                            {option.description}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {fulfillment === 'delivery' && (
                  <>
                    <label className="mt-4 block text-sm font-medium text-brand-green">
                      Zona pengantaran
                      <select
                        name="zoneId"
                        value={form.zoneId}
                        onChange={setField('zoneId')}
                        aria-invalid={Boolean(errors.zoneId)}
                        aria-describedby={errors.zoneId ? 'checkout-zone-error' : undefined}
                        className="mt-1.5 min-h-10 w-full rounded-lg border border-[#ebe2d8] bg-white px-3 text-sm outline-none focus:border-spring-green focus:ring-2 focus:ring-spring-green/20"
                      >
                        <option value="">Pilih zona</option>
                        {STORE_CONFIG.shippingZones.map((zone) => (
                          <option key={zone.id} value={zone.id}>
                            {zone.name} — {formatRupiah(zone.fee)}
                          </option>
                        ))}
                      </select>
                      {errors.zoneId && (
                        <span id="checkout-zone-error" className="mt-1 block text-xs text-raspberry">
                          {errors.zoneId}
                        </span>
                      )}
                    </label>
                    <label className="mt-4 block text-sm font-medium text-brand-green">
                      Alamat pengantaran
                      <textarea
                        name="address"
                        autoComplete="street-address"
                        rows="3"
                        value={form.address}
                        onChange={setField('address')}
                        aria-invalid={Boolean(errors.address)}
                        aria-describedby={errors.address ? 'checkout-address-error' : undefined}
                        className="mt-1.5 w-full resize-y rounded-lg border border-[#ebe2d8] bg-white px-3 py-2 text-sm outline-none focus:border-spring-green focus:ring-2 focus:ring-spring-green/20"
                      />
                      {errors.address && (
                        <span id="checkout-address-error" className="mt-1 block text-xs text-raspberry">
                          {errors.address}
                        </span>
                      )}
                    </label>
                  </>
                )}

                <label className="mt-4 block text-sm font-medium text-brand-green">
                  Tanggal yang diinginkan
                  <input
                    name="deliveryDate"
                    type="date"
                    min={minimumOrderDate()}
                    value={form.deliveryDate}
                    onChange={setField('deliveryDate')}
                    aria-invalid={Boolean(errors.deliveryDate)}
                    aria-describedby={errors.deliveryDate ? 'checkout-date-error' : 'checkout-date-help'}
                    className="mt-1.5 min-h-10 w-full rounded-lg border border-[#ebe2d8] bg-white px-3 text-sm outline-none focus:border-spring-green focus:ring-2 focus:ring-spring-green/20 sm:max-w-xs"
                  />
                  <span id="checkout-date-help" className="mt-1 block text-xs leading-5 text-neutral-600">
                    Pesanan hari yang sama hanya dapat dijadwalkan sebelum pukul 14.00 WIB.
                    Waktu dan ketersediaan tetap perlu dikonfirmasi admin.
                  </span>
                  {errors.deliveryDate && (
                    <span id="checkout-date-error" className="mt-1 block text-xs text-raspberry">
                      {errors.deliveryDate}
                    </span>
                  )}
                </label>

                <label className="mt-4 block text-sm font-medium text-brand-green">
                  Catatan (opsional)
                  <textarea
                    name="notes"
                    rows="2"
                    maxLength="500"
                    value={form.notes}
                    onChange={setField('notes')}
                    className="mt-1.5 w-full resize-y rounded-lg border border-[#ebe2d8] bg-white px-3 py-2 text-sm outline-none focus:border-spring-green focus:ring-2 focus:ring-spring-green/20"
                  />
                </label>
              </section>

              {submitError && (
                <p role="alert" className="border border-raspberry/30 bg-white px-3 py-2 text-sm text-raspberry">
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="flex min-h-11 w-full items-center justify-center rounded-lg bg-[#a64b62] px-5 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-wait disabled:opacity-70"
              >
                {saving ? 'Menyimpan pesanan...' : 'Buat pesanan'}
              </button>
            </form>

            <aside className="h-fit rounded-[16px] border border-[#ebe2d8] bg-white p-4 sm:p-5 lg:sticky lg:top-28">
              <h2 className="font-display text-lg font-bold italic text-[#4b5232]">
                Ringkasan pesanan
              </h2>
              <ul className="mt-4 space-y-3 border-b border-brand-green/15 pb-4">
                {cartItems.map(({ product, quantity }) => (
                  <li key={product.id} className="flex justify-between gap-3 text-sm">
                    <span className="text-[#4b5232]">
                      {product.name} <span className="text-neutral-500">× {quantity}</span>
                    </span>
                    <span className="shrink-0 font-medium text-[#4b5232]">
                      {formatRupiah(product.price * quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between gap-3 text-sm">
                <span className="text-neutral-600">Subtotal produk</span>
                <span className="font-semibold text-brand-green">{formatRupiah(subtotal)}</span>
              </div>
              <div className="mt-3 flex justify-between gap-3 text-sm">
                <span className="text-neutral-600">Ongkir</span>
                <span className="text-right font-medium text-neutral-700">
                  {typeof checkoutShippingFee === 'number'
                    ? formatRupiah(checkoutShippingFee)
                    : 'Pilih zona'}
                </span>
              </div>
              <div className="mt-3 flex justify-between gap-3 text-sm">
                <span className="text-neutral-600">Jasa rangkai</span>
                <span className="font-medium text-neutral-700">
                  {formatRupiah(STORE_CONFIG.arrangementFee)}
                </span>
              </div>
              <div className="mt-4 flex justify-between gap-3 border-t border-brand-green/15 pt-4 font-semibold text-brand-green">
                <span>Subtotal sementara</span>
                <span>
                  {typeof checkoutShippingFee === 'number'
                    ? formatRupiah(subtotal + checkoutShippingFee + STORE_CONFIG.arrangementFee)
                    : 'Pilih zona'}
                </span>
              </div>
              <p className="mt-4 border-t border-brand-green/15 pt-4 text-xs leading-5 text-neutral-600">
                Kode unik Rp {STORE_CONFIG.uniqueTransferCode.min}–Rp {STORE_CONFIG.uniqueTransferCode.max}
                {' '}ditambahkan saat pesanan dibuat. Pesanan setelah pukul{' '}
                {String(STORE_CONFIG.orderCutoffHour).padStart(2, '0')}.00 WIB dijadwalkan untuk besok.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  )
}
