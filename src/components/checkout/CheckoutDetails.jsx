import { formatRupiah } from '../../utils/format'
import { Link } from 'react-router-dom'

function AddonIcon({ type, color }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl"
      style={{ backgroundColor: `${color}22`, color }}
    >
      {type === 'bear' ? (
        <svg viewBox="0 0 32 32" className="h-9 w-9" fill="currentColor">
          <circle cx="9" cy="8" r="4" />
          <circle cx="23" cy="8" r="4" />
          <circle cx="16" cy="13" r="9" />
          <ellipse cx="16" cy="25" rx="9" ry="6" />
          <ellipse cx="16" cy="16" rx="4" ry="3" fill="white" />
          <circle cx="13" cy="12" r="1" fill="white" />
          <circle cx="19" cy="12" r="1" fill="white" />
        </svg>
      ) : type === 'card' ? (
        <svg
          viewBox="0 0 32 32"
          className="h-9 w-9"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="4" y="6" width="24" height="20" rx="4" />
          <path
            d="M16 21s-6-3.5-6-7a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 3.5-6 7-6 7Z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      ) : (
        <svg
          viewBox="0 0 32 32"
          className="h-9 w-9"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path
            d="M10 13a6 6 0 1 1 12 0c0 2.5-1.5 3.5-2.5 5.5h-7C11.5 16.5 10 15.5 10 13Z"
            fill="currentColor"
            opacity=".25"
          />
          <path d="M13 21h6m-5 3h4m-2-17v2m-5-1 1.4 1.4m7.2-1.4L18.2 9" />
        </svg>
      )}
    </span>
  )
}

function FormField({ id, label, error, children, className = '' }) {
  return (
    <label htmlFor={id} className={`block text-sm font-medium text-[#4b5232] ${className}`}>
      {label}
      {children}
      {error && (
        <span id={`${id}-error`} className="mt-1 block text-sm text-raspberry">
          {error}
        </span>
      )}
    </label>
  )
}

export default function CheckoutDetails({
  progress,
  cartItems,
  form,
  setForm,
  setField,
  errors,
  fulfillment,
  setFulfillment,
  updateQuantity,
  selectedAddons,
  availableAddons,
  selectedAddonItems,
  toggleAddon,
  savedAddress,
  isAddressEditorOpen,
  setIsAddressEditorOpen,
  handleSaveAddress,
  handleCancelAddressEdit,
  handleAddAddress,
  checkoutShippingFee,
  checkoutZone,
  zones,
  deliverySlots,
  cutoffHour,
  arrangementFee,
  bankName,
  subtotal,
  previewUniqueCode,
  previewTotal,
  previewLoading,
  previewError,
  minimumDeliveryDate,
  maximumDeliveryDate,
  saving,
  submitReady,
  submitError,
  onSubmit,
}) {
  const savedAddressText = savedAddress
    ? [
        savedAddress.address,
        savedAddress.city,
        savedAddress.postalCode,
      ].filter(Boolean).join(', ')
    : ''

  return (
    <main className="min-h-[55vh] bg-ivory pb-14 pt-4 sm:pt-6">
      <div className="mx-auto w-full max-w-[1280px] px-4 md:px-12 xl:px-[70px]">
        {progress}
        <header className="mb-6 mt-6">
          <Link to="/cart" className="text-xs font-medium text-[#8a8580] hover:text-raspberry sm:text-sm">
            Keranjang Saya / Checkout
          </Link>
          <h1 className="mt-1 font-display text-3xl font-bold italic leading-tight text-[#4A5034] sm:text-[38px] lg:text-[42px]">
            Detail Pesanan
          </h1>
          <p className="mt-1.5 text-xs text-[#6b7355] sm:text-sm">
            Periksa kembali pesananmu sebelum lanjut ke pembayaran.
          </p>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(340px,1fr)] lg:gap-7">
          <form id="checkout-form" onSubmit={onSubmit} noValidate className="space-y-5 sm:space-y-6">
            <section className="rounded-2xl border border-[#ebe2d8] bg-white p-4 sm:p-7">
              <h2 className="font-display text-xl font-bold italic text-[#4A5034] sm:text-2xl">
                Produk yang Dipesan
              </h2>
              <ul className="mt-4 divide-y divide-[#f1ece4]">
                {cartItems.map(({ product, quantity }) => (
                  <li key={product.id} className="flex items-center gap-3 py-3 sm:gap-4">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt=""
                        className="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-20 sm:w-20"
                      />
                    ) : (
                      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#f7e1e8] font-display text-2xl italic text-[#a64b62] sm:h-20 sm:w-20">
                        🌷
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold italic text-[#2e3222] sm:text-base">
                        {product.name ?? 'Rangkaian bunga'}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#6b7355] sm:text-sm">
                        {product.size ?? product.variant ?? ''}
                        {typeof product.color === 'string' && product.color ? ` · Warna ${product.color}` : ''}
                      </p>
                      <div className="mt-2 inline-flex h-8 items-center overflow-hidden rounded-lg border border-[#ebe2d8] bg-white">
                        <button
                          type="button"
                          aria-label={`Kurangi jumlah ${product.name}`}
                          disabled={quantity <= 1 || product.stock <= 0}
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="h-full w-8 text-sm font-semibold text-[#4b5232] hover:bg-[#f5f7ea] disabled:opacity-40 sm:w-9"
                        >
                          −
                        </button>
                        <span className="min-w-6 text-center text-xs font-semibold text-[#2e3222] sm:text-sm">{quantity}</span>
                        <button
                          type="button"
                          aria-label={`Tambah jumlah ${product.name}`}
                          disabled={quantity >= product.stock || product.stock <= 0}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="h-full w-8 text-sm font-semibold text-[#4b5232] hover:bg-[#f5f7ea] disabled:opacity-40 sm:w-9"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-[#b3405b] sm:text-base">
                      {formatRupiah(product.price * quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {availableAddons.length > 0 && (
              <section className="rounded-2xl border border-[#ebe2d8] bg-white p-4 sm:p-7">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-xl font-bold italic text-[#4A5034] sm:text-2xl">
                    Tambahan (Opsional)
                  </h2>
                  <span className="text-xs text-[#6b7355] sm:text-sm">
                    Pilih untuk melengkapi hadiahmu
                  </span>
                </div>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {availableAddons.map((addon) => {
                    const checked = selectedAddons.includes(addon.id)
                    return (
                      <li key={addon.id}>
                        <button
                          type="button"
                          aria-pressed={checked}
                          onClick={() => toggleAddon(addon.id)}
                          className={`flex h-full w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                            checked
                              ? 'border-[#b3405b] bg-[#fff7f8]'
                              : 'border-[#ebe2d8] bg-white hover:border-[#d7a1ad]'
                          }`}
                        >
                          <AddonIcon type={addon.icon ?? 'card'} color={addon.color ?? '#d94e74'} />
                          <span className="min-w-0 flex-1">
                            <span className="line-clamp-2 block text-xs font-semibold leading-4 text-[#2e3222] sm:text-[13px]">
                              {addon.name}
                            </span>
                            <span className="mt-1 block whitespace-nowrap text-xs font-medium text-[#b3405b]">
                              + {formatRupiah(addon.price)}
                            </span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs ${
                              checked
                                ? 'border-[#a64b62] bg-[#a64b62] text-white'
                                : 'border-[#d5d0c7] bg-white'
                            }`}
                          >
                            {checked ? '✓' : ''}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}

            <section className="rounded-2xl border border-[#ebe2d8] bg-white p-4 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold italic text-[#4A5034] sm:text-2xl">
                  Alamat Pengiriman
                </h2>
                <button
                  type="button"
                  onClick={handleAddAddress}
                  className="shrink-0 text-xs font-semibold text-[#b3405b] hover:underline sm:text-sm"
                >
                  + Tambah Alamat Baru
                </button>
              </div>
              <div className="mt-3.5 flex flex-wrap gap-2.5">
                {[
                  { value: 'delivery', label: 'Dikirim' },
                  { value: 'pickup', label: 'Ambil sendiri' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={fulfillment === option.value}
                    onClick={() => setFulfillment(option.value)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-medium transition sm:px-5 sm:py-2 sm:text-sm ${
                      fulfillment === option.value
                        ? 'border-[#a64b62] bg-[#f7e1e8] text-[#a64b62]'
                        : 'border-[#ebe2d8] text-[#6b7355] hover:bg-[#f5f7ea]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {fulfillment === 'delivery' && savedAddress && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#d7788f] bg-[#fff8f9] p-4 sm:gap-4">
                  <span aria-hidden="true" className="mt-0.5 text-base text-[#b3405b]">●</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-[#2e3222] sm:text-[15px]">
                        {savedAddress.customerName}
                      </p>
                      <span className="rounded-full bg-[#4b5232] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Rumah
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#6b7355] sm:text-sm">{savedAddress.phone}</p>
                    <p className="mt-1 text-xs leading-5 text-[#6b7355] sm:text-sm">
                      {savedAddressText}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddressEditorOpen(true)}
                    className="text-xs font-semibold text-[#b3405b] hover:underline sm:text-sm"
                  >
                    Ubah
                  </button>
                </div>
              )}

              {fulfillment === 'delivery' && isAddressEditorOpen && (
                <div className="mt-4 border-t border-dashed border-[#e6ded2] pt-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField id="customerName" label="Nama Penerima" error={errors.customerName}>
                      <input
                        id="customerName"
                        name="customerName"
                        autoComplete="name"
                        value={form.customerName}
                        onChange={setField('customerName')}
                        aria-invalid={Boolean(errors.customerName)}
                        aria-describedby={errors.customerName ? 'customerName-error' : undefined}
                        className="mt-1.5 h-11 w-full rounded-xl border border-[#ebe2d8] bg-white px-3.5 text-sm font-normal outline-none focus:border-spring-green"
                      />
                    </FormField>
                    <FormField id="phone" label="No. WhatsApp Penerima" error={errors.phone}>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        value={form.phone}
                        onChange={setField('phone')}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'phone-error' : undefined}
                        className="mt-1.5 h-11 w-full rounded-xl border border-[#ebe2d8] bg-white px-3.5 text-sm font-normal outline-none focus:border-spring-green"
                      />
                    </FormField>
                  </div>

                  <FormField id="address" label="Alamat Lengkap" error={errors.address} className="mt-4">
                    <input
                      id="address"
                      name="address"
                      autoComplete="street-address"
                      value={form.address}
                      onChange={setField('address')}
                      aria-invalid={Boolean(errors.address)}
                      aria-describedby={errors.address ? 'address-error' : undefined}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#ebe2d8] bg-white px-3.5 text-sm font-normal outline-none focus:border-spring-green"
                    />
                  </FormField>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[1.4fr_1fr]">
                    <FormField id="zoneId" label="Kecamatan / Kota" error={errors.zoneId || errors.city}>
                      <select
                        id="zoneId"
                        name="zoneId"
                        value={form.zoneId}
                        onChange={(event) => {
                          const nextZone = zones.find((zone) => String(zone.id) === String(event.target.value))
                          setForm((current) => ({
                            ...current,
                            zoneId: event.target.value,
                            city: nextZone?.area ?? nextZone?.name ?? '',
                          }))
                        }}
                        aria-invalid={Boolean(errors.zoneId || errors.city)}
                        aria-describedby={errors.zoneId || errors.city ? 'zoneId-error' : undefined}
                        className="mt-1.5 h-11 w-full rounded-xl border border-[#ebe2d8] bg-white px-3.5 text-sm font-normal outline-none focus:border-spring-green"
                      >
                        <option value="">Pilih lokasi</option>
                        {zones.map((zone) => (
                          <option key={zone.id} value={zone.id}>
                            {zone.area ?? zone.name}
                          </option>
                        ))}
                      </select>
                    </FormField>
                    <FormField id="postalCode" label="Kode Pos" error={errors.postalCode}>
                      <input
                        id="postalCode"
                        name="postalCode"
                        inputMode="numeric"
                        maxLength="5"
                        value={form.postalCode}
                        onChange={setField('postalCode')}
                        aria-invalid={Boolean(errors.postalCode)}
                        aria-describedby={errors.postalCode ? 'postalCode-error' : undefined}
                        className="mt-1.5 h-11 w-full rounded-xl border border-[#ebe2d8] bg-white px-3.5 text-sm font-normal outline-none focus:border-spring-green"
                      />
                    </FormField>
                  </div>

                  <FormField id="addressNote" label="Patokan (opsional)" className="mt-4">
                    <input
                      id="addressNote"
                      name="addressNote"
                      value={form.addressNote}
                      onChange={setField('addressNote')}
                      placeholder="Contoh: pagar hitam, sebelah warung"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#ebe2d8] bg-white px-3.5 text-sm font-normal outline-none placeholder:text-[#aaa397] focus:border-spring-green"
                    />
                  </FormField>

                  <div className="mt-4 flex flex-wrap justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={handleCancelAddressEdit}
                      className="h-10 rounded-xl border border-[#5b6540] px-5 text-sm font-medium text-[#4b5232] hover:bg-[#f5f7ea]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveAddress}
                      className="h-10 rounded-xl bg-[#b3405b] px-5 text-sm font-semibold text-white hover:brightness-95"
                    >
                      Simpan Alamat
                    </button>
                  </div>
                </div>
              )}

              {fulfillment === 'pickup' && (
                <p className="mt-4 rounded-xl bg-[#f5f7ea] px-4 py-3.5 text-sm text-[#4b5232]">
                  Lokasi pengambilan akan dikonfirmasi admin setelah pesanan dibuat.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-[#ebe2d8] bg-white p-4 sm:p-7">
              <h2 className="font-display text-xl font-bold italic text-[#4A5034] sm:text-2xl">
                Jadwal &amp; Pesan
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  id="deliveryDate"
                  label="Tanggal Kirim"
                  error={errors.deliveryDate}
                >
                  <input
                    id="deliveryDate"
                    name="deliveryDate"
                    type="date"
                    min={minimumDeliveryDate}
                    max={maximumDeliveryDate}
                    value={form.deliveryDate}
                    onChange={setField('deliveryDate')}
                    aria-invalid={Boolean(errors.deliveryDate)}
                    aria-describedby={errors.deliveryDate ? 'deliveryDate-error' : undefined}
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#ebe2d8] bg-white px-3.5 text-sm font-normal outline-none focus:border-spring-green"
                  />
                </FormField>
                {fulfillment === 'delivery' && (
                  <fieldset>
                    <legend className="text-sm font-medium text-[#4b5232]">Jam Kirim</legend>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {deliverySlots.map((slot, index) => {
                        const slotValue = typeof slot === 'string'
                          ? slot
                          : slot.value ?? slot.label
                        const slotLabel = typeof slot === 'string'
                          ? slot
                          : slot.label ?? slot.value
                        return (
                        <button
                          key={slotValue ?? index}
                          type="button"
                          aria-pressed={form.deliveryTime === slotValue}
                          onClick={() => setForm((current) => ({ ...current, deliveryTime: slotValue }))}
                          className={`h-11 whitespace-nowrap rounded-xl border px-1 text-xs font-medium transition sm:text-[13px] ${
                            form.deliveryTime === slotValue
                              ? 'border-[#b3405b] bg-[#fff5f7] text-[#b3405b]'
                              : 'border-[#ebe2d8] bg-white text-[#4b5232] hover:border-[#d7a1ad]'
                          }`}
                        >
                          {slotLabel}
                        </button>
                      )})}
                    </div>
                    {errors.deliveryTime && (
                      <span role="alert" className="mt-1 block text-sm text-raspberry">
                        {errors.deliveryTime}
                      </span>
                    )}
                  </fieldset>
                )}
              </div>
              <p className="mt-4 rounded-xl bg-[#fff4e0] px-4 py-3 text-xs text-[#78531d] sm:text-sm">
                Pesanan masuk setelah {cutoffHour == null ? '—' : `${String(cutoffHour).padStart(2, '0')}:00`} WIB otomatis dijadwalkan untuk hari berikutnya.
              </p>
              <FormField id="giftMessage" label="Pesan Kartu Ucapan" className="mt-4">
                <textarea
                  id="giftMessage"
                  name="giftMessage"
                  rows="2"
                  maxLength="250"
                  value={form.giftMessage}
                  onChange={setField('giftMessage')}
                  placeholder="Tulis pesan untuk kartu ucapan"
                  className="mt-1.5 w-full resize-y rounded-xl border border-[#ebe2d8] bg-white px-3.5 py-2.5 text-sm font-normal outline-none placeholder:text-[#aaa397] focus:border-spring-green"
                />
              </FormField>
              <FormField id="notes" label="Catatan untuk Florist (opsional)" className="mt-4">
                <textarea
                  id="notes"
                  name="notes"
                  rows="1"
                  maxLength="500"
                  value={form.notes}
                  onChange={setField('notes')}
                  placeholder="Contoh: tolong kurangi baby’s breath"
                  className="mt-1.5 w-full resize-y rounded-xl border border-[#ebe2d8] bg-white px-3.5 py-2.5 text-sm font-normal outline-none placeholder:text-[#aaa397] focus:border-spring-green"
                />
              </FormField>
            </section>

            {submitError && (
              <p role="alert" className="rounded-xl border border-raspberry/30 bg-white px-5 py-3.5 text-sm text-raspberry">
                {submitError}
              </p>
            )}
          </form>

          <aside className="h-fit rounded-2xl border border-[#ebe2d8] bg-white p-4 sm:p-7 lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-bold italic text-[#4A5034] sm:text-2xl">
              Ringkasan Pembayaran
            </h2>
            <ul className="mt-4 space-y-3 border-b border-dashed border-[#e6ded2] pb-4">
              {cartItems.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-3">
                {product.image ? (
                  <img
                    src={product.image}
                    alt=""
                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#f7e1e8] font-display text-sm italic text-[#a64b62]">
                    🌷
                  </span>
                )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold italic text-[#2e3222]">
                    {product.name ?? 'Rangkaian bunga'}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6b7355]">
                      {product.size ?? product.variant ?? product.name} · {quantity} item
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-[#4b5232]">
                    {formatRupiah(product.price * quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-3 text-xs sm:text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#6b7355]">Subtotal produk</dt>
                <dd className="font-semibold text-[#2e3222]">{formatRupiah(subtotal)}</dd>
              </div>
              {selectedAddonItems.map((addon) => (
                <div key={addon.id} className="flex justify-between gap-4">
                  <dt className="truncate text-[#6b7355]">{addon.name}</dt>
                  <dd className="shrink-0 font-semibold text-[#2e3222]">{formatRupiah(addon.price)}</dd>
                </div>
              ))}
              {arrangementFee > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6b7355]">Jasa rangkai</dt>
                  <dd className="font-semibold text-[#2e3222]">{formatRupiah(arrangementFee)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-[#6b7355]">
                  Ongkos kirim
                  {fulfillment === 'delivery' && checkoutZone
                    ? ` (${checkoutZone.area ?? checkoutZone.name})`
                    : ''}
                </dt>
                <dd className="shrink-0 text-right font-semibold text-[#2e3222]">
                  {typeof checkoutShippingFee === 'number'
                    ? formatRupiah(checkoutShippingFee)
                    : 'Pilih lokasi'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6b7355]">Kode unik</dt>
                <dd className="font-semibold text-[#2e3222]">
                  {typeof checkoutShippingFee !== 'number' || previewUniqueCode == null
                    ? '—'
                    : formatRupiah(previewUniqueCode)}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex items-center justify-between gap-4 border-t border-dashed border-[#e6ded2] pt-4">
              <span className="text-sm font-semibold text-[#2e3222]">Total Bayar</span>
              <span className="font-display text-2xl font-bold italic text-[#b3405b] sm:text-3xl">
                {previewLoading ? 'Menghitung...' : typeof previewTotal === 'number' ? formatRupiah(previewTotal) : '—'}
              </span>
            </div>
            {previewError && (
              <p role="alert" className="mt-3 text-xs text-raspberry sm:text-sm">{previewError}</p>
            )}
            {!submitReady && !previewLoading && !previewError && (
              <p className="mt-3 text-xs text-neutral-500 sm:text-sm">
                Lengkapi detail pengiriman untuk menghitung total.
              </p>
            )}
            <p className="mt-4 rounded-xl bg-[#f5f7ea] px-4 py-3 text-xs leading-relaxed text-[#6b7355]">
              Kode unik membantu admin mencocokkan transfermu di mutasi rekening {bankName}.
            </p>
            {submitError && (
              <p role="alert" className="mt-3 rounded-xl border border-raspberry/30 bg-[#fff3f5] px-3.5 py-2.5 text-xs font-medium text-raspberry">
                {submitError}
              </p>
            )}
            <button
              type="submit"
              form="checkout-form"
              disabled={saving || previewLoading || !submitReady}
              className="mt-4 flex h-12 w-full items-center justify-center rounded-xl bg-[#b3405b] px-4 text-sm font-semibold text-white transition hover:brightness-95 disabled:cursor-wait disabled:opacity-70 sm:text-base"
            >
              {saving ? 'Menyimpan pesanan...' : previewLoading ? 'Menghitung total...' : 'Lanjut ke Pembayaran'}
            </button>
            <Link
              to="/catalog"
              className="mt-2.5 flex h-11 items-center justify-center rounded-xl border border-[#5b6540] text-sm font-medium text-[#4b5232] transition hover:bg-[#f5f7ea]"
            >
              Kembali ke Produk
            </Link>
          </aside>
        </div>
      </div>
    </main>
  )
}
