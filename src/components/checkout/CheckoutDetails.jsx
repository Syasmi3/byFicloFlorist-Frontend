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
    <main className="min-h-[55vh] bg-ivory py-0">
      <div className="mx-auto w-full max-w-[1188px] px-4 py-5 sm:px-6 sm:py-10">
        {progress}
        <header className="mb-6 mt-8">
          <Link to="/cart" className="text-[15px] font-medium text-[#6b7355] hover:text-raspberry">
            Keranjang Saya / Checkout
          </Link>
          <h1 className="font-display text-4xl font-bold italic leading-tight text-[#4b5232] sm:text-[44px]">
            Detail Pesanan
          </h1>
          <p className="mt-2 text-base text-[#6b7355] sm:text-[17px]">
            Periksa kembali pesananmu sebelum lanjut ke pembayaran.
          </p>
        </header>

        <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1.6fr)_minmax(360px,1fr)] md:gap-10">
          <form id="checkout-form" onSubmit={onSubmit} noValidate className="space-y-6">
            <section className="rounded-3xl border border-[#ebe2d8] bg-white p-8">
              <h2 className="font-display text-2xl font-bold italic text-[#4b5232]">
                Produk yang Dipesan
              </h2>
              <ul className="mt-4 divide-y divide-[#f1ece4]">
                {cartItems.map(({ product, quantity }) => (
                  <li key={product.id} className="flex items-center gap-4 py-3">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt=""
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#f7e1e8] font-display text-2xl italic text-[#a64b62]">
                        🌷
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[17px] font-bold italic text-[#2e3222]">
                        {product.name ?? 'Rangkaian bunga'}
                      </p>
                      <p className="mt-1 truncate text-[15px] text-[#6b7355]">
                        {product.size ?? product.variant ?? ''}
                        {typeof product.color === 'string' && product.color ? ` · ${product.color}` : ''}
                      </p>
                      <div className="mt-2 inline-flex h-10 items-center overflow-hidden rounded border border-[#ebe2d8]">
                        <button
                          type="button"
                          aria-label={`Kurangi jumlah ${product.name}`}
                          disabled={quantity <= 1 || product.stock <= 0}
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="h-full w-12 text-base text-[#4b5232] disabled:opacity-40"
                        >
                          −
                        </button>
                        <span className="min-w-6 text-center text-[15px]">{quantity}</span>
                        <button
                          type="button"
                          aria-label={`Tambah jumlah ${product.name}`}
                          disabled={quantity >= product.stock || product.stock <= 0}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="h-full w-12 text-base text-[#4b5232] disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <span className="shrink-0 text-base font-semibold text-[#b3405b]">
                      {formatRupiah(product.price * quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {availableAddons.length > 0 && (
              <section className="rounded-3xl border border-[#ebe2d8] bg-white p-8">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-2xl font-bold italic text-[#4b5232]">
                    Tambahan (Opsional)
                  </h2>
                  <span className="text-sm text-[#6b7355]">
                    Pilih untuk melengkapi hadiahmu
                  </span>
                </div>
                <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                            <span className="line-clamp-2 block text-[15px] font-semibold leading-5 text-[#2e3222]">
                              {addon.name}
                            </span>
                            <span className="mt-1 block whitespace-nowrap text-sm text-[#b3405b]">
                              + {formatRupiah(addon.price)}
                            </span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded border text-[15px] ${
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

            <section className="rounded-3xl border border-[#ebe2d8] bg-white p-8">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-2xl font-bold italic text-[#4b5232]">
                  Alamat Pengiriman
                </h2>
                <button
                  type="button"
                  onClick={handleAddAddress}
                  className="shrink-0 text-[15px] font-medium text-[#b3405b] hover:underline"
                >
                  + Tambah Alamat Baru
                </button>
              </div>
              <div className="mt-4 flex gap-4">
                {[
                  { value: 'delivery', label: 'Dikirim' },
                  { value: 'pickup', label: 'Ambil sendiri' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={fulfillment === option.value}
                    onClick={() => setFulfillment(option.value)}
                    className={`rounded-full border px-5 py-2 text-[15px] font-medium ${
                      fulfillment === option.value
                        ? 'border-[#a64b62] bg-[#f7e1e8] text-[#a64b62]'
                        : 'border-[#ebe2d8] text-[#6b7355]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              {fulfillment === 'delivery' && savedAddress && (
                <div className="mt-4 flex items-start gap-4 rounded-xl border border-[#d7788f] bg-[#fff8f9] p-4">
                  <span aria-hidden="true" className="mt-1 text-lg text-[#b3405b]">●</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[15px] font-bold text-[#2e3222]">
                        {savedAddress.customerName}
                      </p>
                      <span className="rounded-full bg-[#4b5232] px-3 py-1 text-xs font-semibold text-white">
                        Rumah
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#6b7355]">{savedAddress.phone}</p>
                    <p className="mt-1 text-sm leading-5 text-[#6b7355]">
                      {savedAddressText}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsAddressEditorOpen(true)}
                    className="text-sm text-[#b3405b] hover:underline"
                  >
                    Ubah
                  </button>
                </div>
              )}

              {fulfillment === 'delivery' && isAddressEditorOpen && (
                <div className="mt-4 border-t border-dashed border-[#e6ded2] pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField id="customerName" label="Nama Penerima" error={errors.customerName}>
                      <input
                        id="customerName"
                        name="customerName"
                        autoComplete="name"
                        value={form.customerName}
                        onChange={setField('customerName')}
                        aria-invalid={Boolean(errors.customerName)}
                        aria-describedby={errors.customerName ? 'customerName-error' : undefined}
                        className="mt-2 h-12 w-full rounded-xl border border-[#ebe2d8] bg-white px-4 text-[15px] font-normal outline-none focus:border-spring-green"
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
                        className="mt-2 h-12 w-full rounded-xl border border-[#ebe2d8] bg-white px-4 text-[15px] font-normal outline-none focus:border-spring-green"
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
                      className="mt-2 h-12 w-full rounded-xl border border-[#ebe2d8] bg-white px-4 text-[15px] font-normal outline-none focus:border-spring-green"
                    />
                  </FormField>

                  <div className="mt-4 grid grid-cols-[1.4fr_1fr] gap-4">
                    <FormField id="zoneId" label="Kecamatan / Kota" error={errors.zoneId || errors.city}>
                      <select
                        id="zoneId"
                        name="zoneId"
                        value={form.zoneId}
                        onChange={(event) => {
                          const nextZone = zones.find((zone) => zone.id === event.target.value)
                          setForm((current) => ({
                            ...current,
                            zoneId: event.target.value,
                            city: nextZone?.area ?? nextZone?.name ?? '',
                          }))
                        }}
                        aria-invalid={Boolean(errors.zoneId || errors.city)}
                        aria-describedby={errors.zoneId || errors.city ? 'zoneId-error' : undefined}
                        className="mt-2 h-12 w-full rounded-xl border border-[#ebe2d8] bg-white px-4 text-[15px] font-normal outline-none focus:border-spring-green"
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
                        className="mt-2 h-12 w-full rounded-xl border border-[#ebe2d8] bg-white px-4 text-[15px] font-normal outline-none focus:border-spring-green"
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
                      className="mt-2 h-12 w-full rounded-xl border border-[#ebe2d8] bg-white px-4 text-[15px] font-normal outline-none placeholder:text-[#aaa397] focus:border-spring-green"
                    />
                  </FormField>

                  <div className="mt-4 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={handleCancelAddressEdit}
                      className="h-12 rounded-xl border border-[#5b6540] px-6 text-[15px] font-medium text-[#4b5232]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveAddress}
                      className="h-12 rounded-xl bg-[#b3405b] px-6 text-[15px] font-semibold text-white"
                    >
                      Simpan Alamat
                    </button>
                  </div>
                </div>
              )}

              {fulfillment === 'pickup' && (
                <p className="mt-4 rounded-xl bg-[#f5f7ea] px-5 py-4 text-[15px] text-[#4b5232]">
                  Lokasi pengambilan akan dikonfirmasi admin setelah pesanan dibuat.
                </p>
              )}
            </section>

            <section className="rounded-3xl border border-[#ebe2d8] bg-white p-8">
              <h2 className="font-display text-2xl font-bold italic text-[#4b5232]">
                Jadwal &amp; Pesan
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-4">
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
                    className="mt-2 h-12 w-full rounded-xl border border-[#ebe2d8] bg-white px-4 text-[15px] font-normal outline-none focus:border-spring-green"
                  />
                </FormField>
                {fulfillment === 'delivery' && (
                  <fieldset>
                    <legend className="text-sm font-medium text-[#4b5232]">Jam Kirim</legend>
                    <div className="mt-2 grid grid-cols-3 gap-2">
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
                          className={`h-12 whitespace-nowrap rounded-xl border px-1 text-[13px] sm:text-sm ${
                            form.deliveryTime === slotValue
                              ? 'border-[#b3405b] bg-[#fff5f7] text-[#b3405b]'
                              : 'border-[#ebe2d8] bg-white text-[#4b5232]'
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
              <p className="mt-4 rounded-xl bg-[#fff4e0] px-4 py-3 text-sm text-[#78531d]">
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
                  className="mt-2 w-full resize-y rounded-xl border border-[#ebe2d8] bg-white px-4 py-3 text-[15px] font-normal outline-none placeholder:text-[#aaa397] focus:border-spring-green"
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
                  className="mt-2 w-full resize-y rounded-xl border border-[#ebe2d8] bg-white px-4 py-3 text-[15px] font-normal outline-none placeholder:text-[#aaa397] focus:border-spring-green"
                />
              </FormField>
            </section>

            {submitError && (
              <p role="alert" className="rounded-xl border border-raspberry/30 bg-white px-6 py-4 text-sm text-raspberry">
                {submitError}
              </p>
            )}
          </form>

          <aside className="h-fit rounded-3xl border border-[#ebe2d8] bg-white p-8 md:sticky md:top-20">
            <h2 className="font-display text-2xl font-bold italic text-[#4b5232]">
              Ringkasan Pembayaran
            </h2>
            <ul className="mt-4 space-y-4 border-b border-dashed border-[#e6ded2] pb-4">
              {cartItems.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-4">
                {product.image ? (
                  <img
                    src={product.image}
                    alt=""
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#f7e1e8] font-display text-sm italic text-[#a64b62]">
                    🌷
                  </span>
                )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-[15px] font-bold italic text-[#2e3222]">
                    {product.name ?? 'Rangkaian bunga'}
                    </p>
                    <p className="mt-1 text-sm text-[#6b7355]">
                      {product.size ?? product.variant ?? product.name} · {quantity} item
                    </p>
                  </div>
                  <span className="shrink-0 text-[15px] font-semibold text-[#4b5232]">
                    {formatRupiah(product.price * quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-4 text-[15px]">
              <div className="flex justify-between gap-4">
                <dt className="text-[#6b7355]">Subtotal produk</dt>
                <dd className="font-semibold text-[#2e3222]">{formatRupiah(subtotal)}</dd>
              </div>
              {selectedAddonItems.map((addon) => (
                <div key={addon.id} className="flex justify-between gap-4">
                  <dt className="truncate text-[#6b7355]">{addon.name}</dt>
                  <dd className="shrink-0 font-medium text-[#2e3222]">{formatRupiah(addon.price)}</dd>
                </div>
              ))}
              {arrangementFee > 0 && (
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6b7355]">Jasa rangkai</dt>
                  <dd className="font-medium text-[#2e3222]">{formatRupiah(arrangementFee)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-[#6b7355]">
                  Ongkos kirim
                  {fulfillment === 'delivery' && checkoutZone
                    ? ` (${checkoutZone.area ?? checkoutZone.name})`
                    : ''}
                </dt>
                <dd className="shrink-0 text-right font-medium text-[#2e3222]">
                  {typeof checkoutShippingFee === 'number'
                    ? formatRupiah(checkoutShippingFee)
                    : 'Pilih lokasi'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#6b7355]">Kode unik</dt>
                <dd className="font-medium text-[#2e3222]">
                  {typeof checkoutShippingFee !== 'number' || previewUniqueCode == null
                    ? '—'
                    : formatRupiah(previewUniqueCode)}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex items-center justify-between gap-4 border-t border-dashed border-[#e6ded2] pt-4">
              <span className="text-[15px] font-semibold text-[#2e3222]">Total Bayar</span>
              <span className="font-display text-3xl font-bold italic text-[#b3405b]">
                {previewLoading ? 'Menghitung...' : typeof previewTotal === 'number' ? formatRupiah(previewTotal) : '—'}
              </span>
            </div>
            {previewError && (
              <p role="alert" className="mt-4 text-[15px] text-raspberry">{previewError}</p>
            )}
            {!submitReady && !previewLoading && !previewError && (
              <p className="mt-4 text-[15px] text-neutral-500">
                Lengkapi detail pengiriman untuk menghitung total.
              </p>
            )}
            <p className="mt-4 rounded-xl bg-[#f5f7ea] px-4 py-4 text-sm leading-5 text-[#6b7355]">
              Kode unik membantu admin mencocokkan transfermu di mutasi rekening {bankName}.
            </p>
            <button
              type="submit"
              form="checkout-form"
              disabled={saving || previewLoading || !submitReady}
              className="mt-4 flex h-14 w-full items-center justify-center rounded-xl bg-[#b3405b] px-4 text-base font-semibold text-white transition hover:brightness-95 disabled:cursor-wait disabled:opacity-70"
            >
              {saving ? 'Menyimpan pesanan...' : previewLoading ? 'Menghitung total...' : 'Lanjut ke Pembayaran'}
            </button>
            <a
              href="/catalog"
              className="mt-3 flex h-12 items-center justify-center rounded-xl border border-[#5b6540] text-[15px] font-medium text-[#4b5232] hover:bg-[#f5f7ea]"
            >
              Kembali ke Produk
            </a>
          </aside>
        </div>
      </div>
    </main>
  )
}
