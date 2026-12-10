import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../context/useCart'
import { useAuth } from '../context/AuthContext'
import { STORE_CONFIG } from '../config/store'
import { readOrders, saveOrders } from '../services/orderService'
import { USE_MOCK } from '../config/features'
import { PREVIEW_ADDRESS, PREVIEW_ADDONS } from '../data/checkoutPreview'
import { CONTACT } from '../data/contact'
import { formatRupiah } from '../utils/format'
import CheckoutDetails from '../components/checkout/CheckoutDetails'
import PaymentTransferPage from './PaymentTransferPage'
import PaymentVerificationPage from './PaymentVerificationPage'

const MAX_SAVED_ORDERS = 50
function getInitialCheckoutForm(user) {
  const preview = USE_MOCK ? PREVIEW_ADDRESS : {}
  return {
    customerName: preview.customerName ?? user?.name ?? '',
    phone: preview.phone ?? user?.phone ?? '',
    address: preview.address ?? '',
    city: preview.city ?? '',
    zoneId: preview.zoneId ?? '',
    postalCode: preview.postalCode ?? '',
    addressNote: preview.addressNote ?? '',
    deliveryDate: minimumOrderDate(),
    deliveryTime: USE_MOCK ? '13:00–15:00' : '',
    giftMessage: USE_MOCK ? 'Selamat ulang tahun, Nadya! Semoga hari-harimu selalu seindah bunga ini.' : '',
    notes: '',
  }
}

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

function getUniqueTransferCode(baseAmount, orders, preferredCode) {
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
  if (availableCodes.includes(preferredCode)) return preferredCode
  return availableCodes[Math.floor(Math.random() * availableCodes.length)]
}

function isValidPhone(value) {
  const compact = value.replace(/[\s()-]/g, '')
  return /^\+?\d{8,15}$/.test(compact)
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

function OrderConfirmation({ order }) {
  const [verificationOrder, setVerificationOrder] = useState(() =>
    order.paymentStatus === 'pending-verification' ? order : null
  )
  const supportUrl = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
    `Halo ${CONTACT.whatsappName}, saya perlu bantuan untuk pesanan ${order.id}.`
  )}`

  const handleProofSubmit = async ({ file, senderName, transferDate }) => {
    if (!USE_MOCK) {
      const message = [
        `Halo ${CONTACT.whatsappName}, saya sudah transfer untuk pesanan ${order.id}.`,
        `Total: ${formatRupiah(order.total)}`,
        `Nama pengirim: ${senderName}`,
        `Tanggal transfer: ${transferDate}`,
        `Nama file bukti: ${file.name}`,
        'Saya akan melampirkan file bukti pembayaran di chat ini.',
      ].join('\n')
      window.open(
        `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`,
        '_blank',
        'noopener,noreferrer'
      )
      return false
    }

    const orders = readOrders()
    const savedOrder = orders.find((item) => item.id === order.id)
    if (!savedOrder) throw new Error('Pesanan tidak ditemukan. Muat ulang halaman lalu coba lagi.')

    const paymentSubmittedAt = new Date().toISOString()
    const updatedOrder = {
      ...savedOrder,
      paymentStatus: 'pending-verification',
      paymentSubmittedAt,
      updatedAt: paymentSubmittedAt,
      paymentSenderName: senderName,
      transferDate,
      paymentProofFileName: file.name,
    }
    saveOrders(orders.map((item) => item.id === order.id ? updatedOrder : item))
    setVerificationOrder(updatedOrder)
  }

  if (verificationOrder) return <PaymentVerificationPage order={verificationOrder} />

  const accountNumber = STORE_CONFIG.bank.accountNumber.replace(
    /^(\d{3})(\d{3})(\d+)$/,
    '$1 $2 $3'
  )

  return (
    <PaymentTransferPage
      key={order.id}
      orderNumber={order.id}
      total={order.total}
      uniqueCode={order.uniqueCode}
      deadline={order.paymentDeadlineAt}
      bankName={STORE_CONFIG.bank.name}
      accountNumber={accountNumber}
      accountName={STORE_CONFIG.bank.accountHolder}
      defaultSenderName={order.accountName ?? order.customerName}
      whatsappUrl={supportUrl}
      onSubmit={handleProofSubmit}
    />
  )
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const orderId = searchParams.get('order')
  const { cartItems, subtotal, clearCart, updateQuantity } = useCart()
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
  const [form, setForm] = useState(() => getInitialCheckoutForm(user))
  const [savedAddress, setSavedAddress] = useState(() =>
    USE_MOCK ? { ...PREVIEW_ADDRESS } : null
  )
  const [isAddressEditorOpen, setIsAddressEditorOpen] = useState(true)
  const [selectedAddons, setSelectedAddons] = useState(() =>
    USE_MOCK ? ['mini-bear'] : []
  )
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)
  const checkoutZone = STORE_CONFIG.shippingZones.find((zone) => zone.id === form.zoneId)
  const checkoutShippingFee =
    fulfillment === 'pickup' ? 0 : checkoutZone?.fee
  const selectedAddonItems = USE_MOCK
    ? PREVIEW_ADDONS.filter((addon) => selectedAddons.includes(addon.id))
    : []
  const addonsSubtotal = selectedAddonItems.reduce((total, addon) => total + addon.price, 0)
  const checkoutSubtotal = subtotal + addonsSubtotal
  const previewBaseAmount =
    checkoutSubtotal +
    (typeof checkoutShippingFee === 'number' ? checkoutShippingFee : 0) +
    STORE_CONFIG.arrangementFee
  const previewUniqueCode = useMemo(() => {
    if (cartItems.length === 0) return null
    try {
      return getUniqueTransferCode(previewBaseAmount, readOrders())
    } catch (error) {
      console.error('Kode unik checkout belum dapat dihitung.', error)
      return null
    }
  }, [cartItems.length, previewBaseAmount])

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  const handleSaveAddress = () => {
    setSavedAddress({
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      zoneId: form.zoneId,
      postalCode: form.postalCode.trim(),
      addressNote: form.addressNote.trim(),
    })
    setIsAddressEditorOpen(false)
  }

  const handleCancelAddressEdit = () => {
    if (savedAddress) {
      setForm((current) => ({ ...current, ...savedAddress }))
    }
    setIsAddressEditorOpen(false)
  }

  const handleAddAddress = () => {
    setSavedAddress(null)
    setForm((current) => ({
      ...current,
      address: '',
      city: '',
      zoneId: '',
      postalCode: '',
      addressNote: '',
    }))
    setIsAddressEditorOpen(true)
  }

  const toggleAddon = (addonId) => {
    setSelectedAddons((current) =>
      current.includes(addonId)
        ? current.filter((value) => value !== addonId)
        : [...current, addonId]
    )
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
    if (fulfillment === 'delivery' && !form.city.trim()) {
      nextErrors.city = 'Masukkan kecamatan atau kota.'
    }
    if (fulfillment === 'delivery' && !/^\d{5}$/.test(form.postalCode.trim())) {
      nextErrors.postalCode = 'Masukkan kode pos 5 digit.'
    }
    if (fulfillment === 'delivery' && !selectedZone) {
      nextErrors.zoneId = 'Pilih zona pengantaran.'
    }
    if (fulfillment === 'delivery' && !form.deliveryTime) {
      nextErrors.deliveryTime = 'Pilih jam pengiriman.'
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
      const items = [
        ...cartItems.map(({ product, quantity }) => ({
          id: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity,
        })),
        ...selectedAddonItems.map((addon) => ({
          id: `addon-${addon.id}`,
          name: addon.name,
          image: null,
          price: addon.price,
          quantity: 1,
        })),
      ]
      const orders = readOrders()
      const shippingFee = fulfillment === 'delivery' ? selectedZone.fee : 0
      const arrangementFee = STORE_CONFIG.arrangementFee
      const baseAmount = checkoutSubtotal + shippingFee + arrangementFee
      const uniqueCode = getUniqueTransferCode(baseAmount, orders, previewUniqueCode)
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
        accountName: user?.name ?? name,
        customerId: user?.id ?? null,
        customerEmail: user?.email ?? null,
        phone: form.phone.trim(),
        fulfillment,
        address: fulfillment === 'delivery'
          ? [address, form.city.trim(), form.postalCode.trim()].filter(Boolean).join(', ')
          : '',
        city: fulfillment === 'delivery' ? form.city.trim() : '',
        postalCode: fulfillment === 'delivery' ? form.postalCode.trim() : '',
        addressNote: fulfillment === 'delivery' ? form.addressNote.trim() : '',
        zoneId: fulfillment === 'delivery' ? selectedZone.id : '',
        deliveryDate: form.deliveryDate,
        deliveryTime: fulfillment === 'delivery' ? form.deliveryTime : '',
        giftMessage: form.giftMessage.trim(),
        notes: form.notes.trim(),
        items,
        subtotal: checkoutSubtotal,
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

  if (orderLookup.order) {
    return <OrderConfirmation key={orderLookup.order.id} order={orderLookup.order} />
  }

  if (cartItems.length === 0) {
    return (
      <main className="min-h-[55vh] bg-ivory px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-[1188px]">
          <CheckoutProgress activeStep={1} />
          {orderLookup.error && (
            <p role="alert" className="mt-5 border border-raspberry/30 bg-white px-4 py-3 text-sm text-raspberry">
              {orderLookup.error}
            </p>
          )}
          <section className="mt-5 rounded-[16px] border border-[#ebe2d8] bg-white px-5 py-12 text-center">
            <h1 className="font-display text-2xl font-bold italic text-[#4b5232]">
              Keranjangmu masih kosong
            </h1>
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
        </div>
      </main>
    )
  }

  return (
    <CheckoutDetails
      progress={<CheckoutProgress activeStep={1} />}
      cartItems={cartItems}
      form={form}
      setForm={setForm}
      setField={setField}
      errors={errors}
      fulfillment={fulfillment}
      setFulfillment={setFulfillment}
      updateQuantity={updateQuantity}
      selectedAddons={selectedAddons}
      selectedAddonItems={selectedAddonItems}
      toggleAddon={toggleAddon}
      savedAddress={savedAddress}
      isAddressEditorOpen={isAddressEditorOpen}
      setIsAddressEditorOpen={setIsAddressEditorOpen}
      handleSaveAddress={handleSaveAddress}
      handleCancelAddressEdit={handleCancelAddressEdit}
      handleAddAddress={handleAddAddress}
      checkoutShippingFee={checkoutShippingFee}
      checkoutZone={checkoutZone}
      subtotal={subtotal}
      previewUniqueCode={previewUniqueCode}
      previewBaseAmount={previewBaseAmount}
      minimumDeliveryDate={minimumOrderDate()}
      saving={saving}
      submitError={submitError}
      onSubmit={handleSubmit}
    />
  )
}
