import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CheckoutDetails from '../components/checkout/CheckoutDetails'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/useCart'
import { STORE_CONFIG } from '../config/store'
import {
  createOrder,
  getCheckoutInfo,
  previewOrder,
} from '../services/orderService'

const EMPTY_ITEMS = []

function getInitialCheckoutForm(user) {
  return {
    customerName: user?.name ?? '',
    phone: user?.phone ?? '',
    address: '',
    city: '',
    zoneId: '',
    postalCode: '',
    addressNote: '',
    deliveryDate: '',
    deliveryTime: '',
    giftMessage: '',
    notes: '',
  }
}

function isValidPhone(value) {
  const compact = value.replace(/[\s()-]/g, '')
  return /^\+?\d{8,15}$/.test(compact)
}

function CheckoutProgress({ activeStep }) {
  const steps = ['Detail Pesanan', 'Pembayaran', 'Selesai']

  return (
    <ol aria-label="Tahap pemesanan" className="mx-auto flex w-full max-w-[680px] items-center justify-center">
      {steps.map((label, index) => {
        const step = index + 1
        const complete = step < activeStep
        const active = step === activeStep
        return (
          <li key={label} className="flex min-w-0 flex-1 items-center last:flex-none" aria-current={active ? 'step' : undefined}>
            <span className="flex items-center gap-2 sm:gap-2.5">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold sm:h-8 sm:w-8 sm:text-sm ${
                complete
                  ? 'border-[#4b5232] bg-[#4b5232] text-white'
                  : active
                    ? 'border-[#a64b62] bg-[#a64b62] text-white'
                    : 'border-[#ebe2d8] bg-white text-[#6b7355]'
              }`}>
                {complete ? '✓' : step}
              </span>
              <span className={`whitespace-nowrap text-xs sm:text-sm ${
                active || complete ? 'font-semibold text-[#2e3222]' : 'text-[#6b7355]'
              }`}>
                {label}
              </span>
            </span>
            {index < steps.length - 1 && (
              <span className={`mx-2 h-px flex-1 sm:mx-4 ${
                complete ? 'bg-[#4b5232]' : 'bg-[#ebe2d8]'
              }`} />
            )}
          </li>
        )
      })}
    </ol>
  )
}

function getOrderPayload({
  cartItems,
  selectedAddons,
  fulfillment,
  form,
  quoteToken,
}) {
  // buket custom dari game dikirim sebagai designId, bukan sebagai produk katalog
  const design = cartItems.find(({ product }) => product.designId)
  return {
    ...(design ? { designId: design.product.designId } : {}),
    items: cartItems.filter(({ product }) => !product.designId).map(({ product, quantity }) => ({
      // id baris keranjang bisa berbeda per ukuran/warna; kirim id produk aslinya
      productId: product.productId ?? product.id,
      ...(product.variantKey ? { variantKey: product.variantKey } : {}),
      // hanya kirim warna yang DIPILIH pelanggan (satu nama), bukan daftar warna produk
      ...(typeof product.color === 'string' && product.color ? { color: product.color } : {}),
      qty: quantity,
    })),
    addOns: selectedAddons.map((id) => ({ id })),
    deliveryMethod: fulfillment,
    recipientName: form.customerName.trim(),
    recipientPhone: form.phone.trim(),
    ...(fulfillment === 'delivery'
      ? {
          address: form.address.trim(),
          districtCity: form.city.trim(),
          postalCode: form.postalCode.trim(),
          landmark: form.addressNote.trim(),
          deliverySlot: form.deliveryTime,
        }
      : {}),
    deliveryDate: form.deliveryDate,
    cardMessage: form.giftMessage.trim(),
    note: form.notes.trim(),
    ...(quoteToken ? { quoteToken } : {}),
  }
}

function apiErrorMessage(error) {
  if (error?.status === 401) {
    return 'Sesi login berakhir. Silakan masuk kembali untuk melanjutkan checkout.'
  }
  if (/stok|stock/i.test(error?.message ?? '')) {
    return 'Stok produk berubah atau sudah habis. Perbarui keranjang sebelum melanjutkan.'
  }
  return error instanceof Error ? error.message : 'Permintaan checkout gagal.'
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { cartItems, subtotal: cartSubtotal, clearCart, updateQuantity } = useCart()
  const { user } = useAuth()
  const [checkoutInfo, setCheckoutInfo] = useState(null)
  const [infoLoading, setInfoLoading] = useState(true)
  const [infoError, setInfoError] = useState('')
  const [fulfillment, setFulfillment] = useState('delivery')
  const [form, setForm] = useState(() => getInitialCheckoutForm(user))
  const [savedAddress, setSavedAddress] = useState(null)
  const [isAddressEditorOpen, setIsAddressEditorOpen] = useState(true)
  const [selectedAddons, setSelectedAddons] = useState([])
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)
  const [previewData, setPreviewData] = useState(null)
  const [previewLoading, setPreviewLoading] = useState(false)
  const [previewError, setPreviewError] = useState('')

  useEffect(() => {
    let active = true
    setInfoLoading(true)
    setInfoError('')
    getCheckoutInfo()
      .then((data) => {
        if (!active) return
        setCheckoutInfo(data)
        const firstSlot = data.deliverySlots?.[0]
        setForm((current) => ({
          ...current,
          deliveryDate: current.deliveryDate || data.minDate || '',
          deliveryTime:
            current.deliveryTime ||
            (typeof firstSlot === 'string' ? firstSlot : firstSlot?.value ?? ''),
        }))
      })
      .catch((error) => {
        if (active) setInfoError(apiErrorMessage(error))
      })
      .finally(() => {
        if (active) setInfoLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const zones = Array.isArray(checkoutInfo?.zones) ? checkoutInfo.zones : []
  const availableAddons = Array.isArray(checkoutInfo?.addOns)
    ? checkoutInfo.addOns
    : EMPTY_ITEMS
  const checkoutZone = zones.find((zone) => String(zone.id) === String(form.zoneId))
  // Kota efektif: isian kecamatan/kota, atau nama area zona yang dipilih.
  const effectiveCity = form.city.trim() || checkoutZone?.area || ''
  const selectedAddonItems = useMemo(
    () => availableAddons.filter((addon) => selectedAddons.includes(addon.id)),
    [availableAddons, selectedAddons]
  )
  const selectedAddonIds = useMemo(
    () => selectedAddonItems.map((addon) => addon.id),
    [selectedAddonItems]
  )
  const previewPayload = useMemo(() => {
    if (!checkoutInfo || cartItems.length === 0 || !form.deliveryDate) return null
    if (form.customerName.trim().length < 2 || !isValidPhone(form.phone)) return null
    if (
      fulfillment === 'delivery' &&
      (!form.address.trim() ||
        !effectiveCity ||
        !form.postalCode.trim() ||
        !form.deliveryTime)
    ) {
      return null
    }
    return getOrderPayload({
      cartItems,
      selectedAddons: selectedAddonIds,
      fulfillment,
      form: { ...form, city: effectiveCity },
    })
  }, [
    cartItems,
    checkoutInfo,
    effectiveCity,
    form,
    fulfillment,
    selectedAddonIds,
  ])
  const previewKey = JSON.stringify(previewPayload)

  useEffect(() => {
    let active = true
    let timer
    if (!previewPayload) {
      setPreviewData(null)
      setPreviewError('')
      setPreviewLoading(false)
      return () => {
        active = false
      }
    }

    setPreviewData(null)
    setPreviewLoading(true)
    setPreviewError('')
    timer = window.setTimeout(() => {
      previewOrder(previewPayload)
        .then((data) => {
          if (active) setPreviewData({ ...data, requestKey: previewKey })
        })
        .catch((error) => {
          if (active) setPreviewError(apiErrorMessage(error))
        })
        .finally(() => {
          if (active) setPreviewLoading(false)
        })
    }, 300)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [previewKey, previewPayload])

  const setField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setSubmitError('')
  }

  const validateAddress = () => {
    const nextErrors = {}
    const name = form.customerName.trim()
    const address = form.address.trim()

    if (name.length < 2) nextErrors.customerName = 'Masukkan nama pemesan.'
    if (!isValidPhone(form.phone)) {
      nextErrors.phone = 'Masukkan nomor WhatsApp yang valid (8–15 angka).'
    }
    if (fulfillment === 'delivery' && address.length < 8) {
      nextErrors.address = 'Masukkan alamat pengantaran yang lengkap (min. 8 karakter).'
    }
    if (fulfillment === 'delivery' && !effectiveCity) {
      nextErrors.city = 'Pilih atau masukkan kecamatan / kota.'
    }
    if (fulfillment === 'delivery' && !/^\d{5}$/.test(form.postalCode.trim())) {
      nextErrors.postalCode = 'Masukkan kode pos 5 digit.'
    }
    return nextErrors
  }

  const handleSaveAddress = () => {
    const addressErrors = validateAddress()
    if (Object.keys(addressErrors).length > 0) {
      setErrors((current) => ({ ...current, ...addressErrors }))
      setIsAddressEditorOpen(true)
      return
    }
    setSavedAddress({
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      city: effectiveCity,
      zoneId: form.zoneId,
      postalCode: form.postalCode.trim(),
      addressNote: form.addressNote.trim(),
    })
    setIsAddressEditorOpen(false)
  }

  const handleCancelAddressEdit = () => {
    if (savedAddress) setForm((current) => ({ ...current, ...savedAddress }))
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

  const handleSubmit = async (event) => {
    event.preventDefault()
    const addressErrors = validateAddress()
    const nextErrors = { ...addressErrors }
    if (fulfillment === 'delivery' && !form.deliveryTime) {
      nextErrors.deliveryTime = 'Pilih jam pengiriman.'
    }
    if (
      !form.deliveryDate ||
      form.deliveryDate < (checkoutInfo?.minDate ?? '') ||
      (checkoutInfo?.maxDate && form.deliveryDate > checkoutInfo.maxDate)
    ) {
      nextErrors.deliveryDate =
        'Tanggal tidak memenuhi batas pemesanan. Pilih tanggal yang tersedia.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      if (Object.keys(addressErrors).length > 0) {
        setIsAddressEditorOpen(true)
      }
      setSubmitError(Object.values(nextErrors)[0])
      return
    }

    if (cartItems.length === 0) {
      setSubmitError('Keranjang kosong. Tambahkan produk sebelum membuat pesanan.')
      return
    }
    if (cartItems.some(({ product }) => product.stock <= 0)) {
      setSubmitError('Stok salah satu produk sudah habis. Perbarui keranjang sebelum melanjutkan.')
      return
    }
    const currentPreview =
      previewData?.requestKey === previewKey ? previewData : null
    const hasUniqueCode =
      checkoutInfo.uniqueCodeEnabled === false ||
      Number.isFinite(currentPreview?.uniqueCode)
    if (
      !currentPreview?.quoteToken ||
      !Number.isFinite(currentPreview.total) ||
      !hasUniqueCode
    ) {
      setSubmitError(
        previewError || 'Total pesanan belum tersedia. Periksa kembali detail pesanan.'
      )
      return
    }

    setSubmitError('')
    setSaving(true)
    try {
      const createdOrder = await createOrder(
        { ...previewPayload, quoteToken: currentPreview.quoteToken }
      )
      if (!createdOrder.resourceId) {
        throw new Error('Respons pesanan tidak menyertakan UUID untuk halaman pembayaran.')
      }
      clearCart()
      navigate(`/payment/${encodeURIComponent(createdOrder.resourceId)}`)
    } catch (error) {
      setSubmitError(apiErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  if (infoLoading) {
    return <p className="mx-auto max-w-[1188px] px-4 py-8 text-sm text-neutral-600" role="status">Memuat informasi checkout...</p>
  }
  if (infoError) {
    return <p className="mx-auto max-w-[1188px] rounded-xl border border-raspberry/30 bg-white px-4 py-3 text-sm text-raspberry" role="alert">{infoError}</p>
  }
  if (cartItems.length === 0) {
    return (
      <main className="min-h-[55vh] bg-ivory px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-[1188px]">
          <CheckoutProgress activeStep={1} />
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

  const currentPreview =
    previewData?.requestKey === previewKey ? previewData : null
  const checkoutShippingFee = fulfillment === 'pickup'
    ? 0
    : currentPreview?.shippingFee ?? checkoutZone?.fee
  const previewUniqueCode = checkoutInfo.uniqueCodeEnabled === false
    ? 0
    : currentPreview?.uniqueCode
  const previewTotal = currentPreview?.total
  const submitReady = Boolean(
    currentPreview?.quoteToken &&
      Number.isFinite(previewTotal) &&
      Number.isFinite(previewUniqueCode)
  )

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
      availableAddons={availableAddons}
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
      zones={zones}
      deliverySlots={checkoutInfo.deliverySlots ?? []}
      cutoffHour={checkoutInfo.cutoffHour}
      arrangementFee={currentPreview?.arrangementFee ?? checkoutInfo.assemblyFee ?? 0}
      bankName={checkoutInfo?.bankName || STORE_CONFIG.bank.name}
      subtotal={currentPreview?.subtotal ?? cartSubtotal}
      previewUniqueCode={previewUniqueCode}
      previewTotal={previewTotal}
      previewLoading={previewLoading}
      previewError={previewError}
      minimumDeliveryDate={checkoutInfo.minDate}
      maximumDeliveryDate={checkoutInfo.maxDate}
      saving={saving}
      submitReady={submitReady}
      submitError={submitError}
      onSubmit={handleSubmit}
    />
  )
}
