import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { AdminCard, AdminModal, AdminNotice, AdminToast, adminButton } from '../../components/admin/AdminOrderUI'
import { Field, FormErrorPill, Toggle, formatThousands, parseNumber } from '../../components/admin/AdminStockUI'
import { adminSettingsService, fieldErrors } from '../../services/adminCatalogService'
import { formatRupiah } from '../../utils/format'

const pill = (error) =>
  `h-14 w-full rounded-full border-2 bg-white px-6 text-lg text-neutral-900 outline-none transition placeholder:text-neutral-400 ${
    error ? 'border-raspberry' : 'border-[#EEDFD8] focus:border-spring-green'
  }`

function Section({ title, subtitle, children, action }) {
  return (
    <AdminCard>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-raspberry">{title}</h2>
          {subtitle && <p className="mt-1 text-[17px] text-neutral-600">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </AdminCard>
  )
}

const Label = ({ children }) => <p className="mb-2 px-2 text-[15px] text-neutral-600">{children}</p>

function MailIcon() {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blush text-raspberry">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    </span>
  )
}

// "+62 812-3456-7890" / "0812..." -> "62812...". Kosong/aneh dibiarkan supaya divalidasi.
function normalizeWa(text) {
  const digits = String(text ?? '').replace(/[^\d]/g, '')
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  return digits
}
const displayWa = (n = '') => (n.startsWith('62') ? `+62 ${n.slice(2).replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3')}` : n)

function toForm(s) {
  return {
    bankName: s.bankName ?? 'BCA',
    accountNumber: s.accountNumber ?? '',
    accountName: s.accountName ?? '',
    whatsappNumber: displayWa(s.whatsappNumber ?? ''),
    whatsappEnabled: Boolean(s.whatsappEnabled),
    cutoffHour: String(s.cutoffHour ?? 14),
    paymentDeadlineHours: String(s.paymentDeadlineHours ?? 24),
    assemblyFee: formatThousands(s.assemblyFee ?? 0),
    assemblyFeeEnabled: Boolean(s.assemblyFeeEnabled),
    uniqueCodeEnabled: Boolean(s.uniqueCodeEnabled),
    uniqueCodeMin: String(s.uniqueCodeMin ?? 1),
    uniqueCodeMax: String(s.uniqueCodeMax ?? 99),
  }
}

function ZoneModal({ zone, onClose, onSaved }) {
  const [form, setForm] = useState({ name: zone?.name ?? '', area: zone?.area ?? '', fee: zone ? formatThousands(zone.fee) : '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setErrors((x) => ({ ...x, [k]: undefined }))
  }

  async function save(event) {
    event.preventDefault()
    const fee = parseNumber(form.fee)
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Wajib diisi'
    if (form.area.trim().length < 2) e.area = 'Wajib diisi'
    if (fee === null) e.fee = 'Wajib diisi'
    else if (Number.isNaN(fee)) e.fee = 'Harus berupa angka'
    else if (fee < 0) e.fee = 'Tidak boleh negatif'
    setErrors(e)
    if (Object.keys(e).length) return
    setSaving(true)
    try {
      const payload = { name: form.name.trim(), area: form.area.trim(), fee: Math.round(fee) }
      const saved = zone ? await adminSettingsService.updateZone(zone.id, payload) : await adminSettingsService.createZone(payload)
      onSaved(saved, Boolean(zone))
    } catch (err) {
      setErrors({ ...fieldErrors(err), form: err.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminModal open title={zone ? 'Ubah zona' : 'Tambah zona'} icon="+" description="Tarif dipakai otomatis saat pelanggan memilih alamat di checkout." onClose={() => !saving && onClose()} labelledBy="zone-title">
      <form onSubmit={save} noValidate className="space-y-4">
        <Field label="Nama zona" error={errors.name}>
          <input value={form.name} onChange={set('name')} placeholder="Zona 6" maxLength={30} className={pill(errors.name)} />
        </Field>
        <Field label="Area" error={errors.area}>
          <input value={form.area} onChange={set('area')} placeholder="Contoh: Tangerang Selatan" maxLength={120} className={pill(errors.area)} />
        </Field>
        <Field label="Tarif" error={errors.fee}>
          <input value={form.fee} onChange={set('fee')} inputMode="numeric" placeholder="Rp 20.000" className={pill(errors.fee)} />
        </Field>
        {errors.form && <AdminNotice message={errors.form} />}
        <div className="grid grid-cols-2 gap-4 pt-2">
          <button type="button" onClick={onClose} className={adminButton.outline}>Batal</button>
          <button type="submit" disabled={saving} className={adminButton.danger}>{saving ? 'Menyimpan...' : 'Simpan Zona'}</button>
        </div>
      </form>
    </AdminModal>
  )
}

export default function AdminSettingsPage() {
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'operasional' ? 'operasional' : 'umum'
  const [settings, setSettings] = useState(null)
  const [form, setForm] = useState(null)
  const [templates, setTemplates] = useState([])
  const [zones, setZones] = useState([])
  const [errors, setErrors] = useState({})
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const [zoneModal, setZoneModal] = useState(null) // { zone } | { zone: null }
  const [zoneDelete, setZoneDelete] = useState(null)
  const [toast, setToast] = useState(location.state?.toast ?? null)
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    Promise.all([adminSettingsService.get(), adminSettingsService.templates(), adminSettingsService.zones()])
      .then(([s, t, z]) => {
        setSettings(s)
        setForm(toForm(s))
        setTemplates(t.items ?? [])
        setZones(z.items ?? [])
      })
      .catch((err) => setLoadError(err.message))
  }, [])

  const set = (key) => (event) => {
    const value = event?.target ? event.target.value : event
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function validate() {
    const e = {}
    const wa = normalizeWa(form.whatsappNumber)
    const fee = parseNumber(form.assemblyFee)
    const deadline = parseNumber(form.paymentDeadlineHours)
    const min = parseNumber(form.uniqueCodeMin)
    const max = parseNumber(form.uniqueCodeMax)
    if (form.accountNumber && !/^[\d ]{6,30}$/.test(form.accountNumber.trim())) e.accountNumber = 'Hanya angka'
    if (!form.bankName.trim()) e.bankName = 'Wajib'
    if (!/^62\d{8,13}$/.test(wa)) e.whatsappNumber = 'Contoh: +62 812-3456-7890'
    if (fee === null || Number.isNaN(fee) || fee < 0) e.assemblyFee = 'Harus berupa angka'
    if (deadline === null || Number.isNaN(deadline) || deadline < 1 || deadline > 72) e.paymentDeadlineHours = '1–72 jam'
    if (min === null || Number.isNaN(min) || min < 0 || max === null || Number.isNaN(max) || max > 9999 || min > max) e.uniqueCode = 'Rentang tidak valid'
    setErrors(e)
    return Object.keys(e).length
      ? { errors: e }
      : { payload: {
          bankName: form.bankName.trim(), accountNumber: form.accountNumber.trim(), accountName: form.accountName.trim(),
          whatsappNumber: wa, whatsappEnabled: form.whatsappEnabled, cutoffHour: Number(form.cutoffHour), paymentDeadlineHours: Math.round(deadline),
          assemblyFee: Math.round(fee), assemblyFeeEnabled: form.assemblyFeeEnabled, uniqueCodeEnabled: form.uniqueCodeEnabled,
          uniqueCodeMin: Math.round(min), uniqueCodeMax: Math.round(max),
        } }
  }

  async function save() {
    const { payload, errors: found } = validate()
    if (!payload) {
      // pindah ke tab yang punya kotak merah
      const onOps = ['paymentDeadlineHours', 'assemblyFee', 'uniqueCode'].some((k) => found[k])
      const onUmum = ['bankName', 'accountNumber', 'whatsappNumber'].some((k) => found[k])
      if (onOps && !onUmum) setParams({ tab: 'operasional' })
      if (onUmum && !onOps) setParams({})
      setToast({ tone: 'error', title: 'Ada isian yang belum benar', message: 'Periksa kotak bertanda merah lalu simpan lagi.' })
      return
    }
    setSaving(true)
    try {
      const saved = await adminSettingsService.update(payload)
      setSettings(saved)
      setForm(toForm(saved))
      setToast({ tone: 'success', title: 'Pengaturan disimpan', message: 'Perubahan langsung berlaku di checkout pelanggan.' })
    } catch (err) {
      setErrors(fieldErrors(err))
      setToast({ tone: 'error', title: 'Pengaturan gagal disimpan', message: err.message })
    } finally {
      setSaving(false)
    }
  }

  async function toggleTemplate(t, enabled) {
    setTemplates((list) => list.map((x) => (x.key === t.key ? { ...x, enabled } : x)))
    try {
      await adminSettingsService.updateTemplate(t.key, { enabled })
    } catch (err) {
      setTemplates((list) => list.map((x) => (x.key === t.key ? { ...x, enabled: !enabled } : x)))
      setToast({ tone: 'error', title: 'Template gagal diubah', message: err.message })
    }
  }

  async function deleteZone() {
    const z = zoneDelete
    try {
      await adminSettingsService.removeZone(z.id)
      setZones((list) => list.filter((x) => x.id !== z.id))
      setToast({ tone: 'success', title: `${z.name} dihapus`, message: 'Pesanan lama tetap memakai tarif saat dibuat.' })
    } catch (err) {
      setToast({ tone: 'error', title: 'Zona gagal dihapus', message: err.message })
    } finally {
      setZoneDelete(null)
    }
  }

  if (loadError) return <AdminNotice message={loadError} />
  if (!form) return <p className="text-sm text-neutral-600" role="status">Memuat pengaturan...</p>

  const errorCount = Object.values(errors).filter(Boolean).length

  return (
    <div className="space-y-6 pb-24">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl italic leading-tight text-raspberry sm:text-6xl">Pengaturan Toko</h1>
          <span aria-hidden="true" className="mt-3 block w-48 border-b-2 border-dotted border-brand-green/70" />
          <div role="tablist" aria-label="Bagian pengaturan" className="mt-1 inline-flex rounded-full border border-[#F3E2E6] bg-white p-1.5">
            {[
              ['umum', 'Umum'],
              ['operasional', 'Operasional'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setParams(key === 'umum' ? {} : { tab: key })}
                className={`rounded-full px-10 py-3 text-lg font-semibold transition ${tab === key ? 'bg-spring-green text-white' : 'text-brand-green hover:bg-sage'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <FormErrorPill count={errorCount} />
      </header>

      {tab === 'umum' ? (
        <div className="grid items-start gap-6 xl:grid-cols-2">
          <div className="space-y-6">
            <Section title="Rekening Pembayaran" subtitle="Tampil di instruksi pembayaran pelanggan">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
                <div>
                  <Label>Bank</Label>
                  <Field error={errors.bankName}>
                    <input value={form.bankName} onChange={set('bankName')} maxLength={40} className={pill(errors.bankName)} />
                  </Field>
                </div>
                <div>
                  <Label>No. rekening</Label>
                  <Field error={errors.accountNumber}>
                    <input value={form.accountNumber} onChange={set('accountNumber')} inputMode="numeric" placeholder="1234 5678 90" className={pill(errors.accountNumber)} />
                  </Field>
                </div>
              </div>
              <div className="mt-4">
                <Label>Nama pemilik</Label>
                <input value={form.accountName} onChange={set('accountName')} maxLength={80} placeholder="by.ficlo florist" className={pill()} />
              </div>
            </Section>

            <Section title="Kontak Admin" subtitle="Dipakai tombol Hubungi Admin di chatbot">
              <Label>Nomor WhatsApp admin</Label>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Field error={errors.whatsappNumber} className="min-w-[260px] flex-1 sm:max-w-sm">
                  <input value={form.whatsappNumber} onChange={set('whatsappNumber')} inputMode="tel" placeholder="+62 812-xxxx-xxxx" className={pill(errors.whatsappNumber)} />
                </Field>
                <span className="flex items-center gap-4 text-lg text-neutral-700">
                  Aktif <Toggle label="Aktifkan tombol Hubungi Admin" checked={form.whatsappEnabled} onChange={set('whatsappEnabled')} />
                </span>
              </div>
            </Section>
          </div>

          <Section title="Template Email Notifikasi" subtitle="Email otomatis yang dikirim saat status pesanan berubah">
            <ul className="divide-y divide-[#F3E2E6]">
              {templates.map((t) => (
                <li key={t.key} className="flex items-center gap-4 py-3">
                  <MailIcon />
                  <span className="flex-1 text-lg text-neutral-800">{t.title}</span>
                  <Link to={`/admin/pengaturan/template/${t.key}`} className="font-semibold text-raspberry hover:underline">Ubah template</Link>
                  <Toggle label={`Kirim email ${t.title}`} checked={t.enabled} onChange={(on) => toggleTemplate(t, on)} />
                </li>
              ))}
            </ul>
          </Section>
        </div>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-6">
            <Section title="Jadwal Pemesanan" subtitle="Aturan cut-off dan batas waktu pembayaran">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Cut-off pesanan</Label>
                  <select value={form.cutoffHour} onChange={set('cutoffHour')} className={`${pill()} appearance-none`}>
                    {Array.from({ length: 24 }, (_, h) => (
                      <option key={h} value={h}>{String(h).padStart(2, '0')}.00 WIB</option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>Batas waktu bayar</Label>
                  <Field error={errors.paymentDeadlineHours}>
                    <input value={form.paymentDeadlineHours} onChange={set('paymentDeadlineHours')} inputMode="numeric" className={`${pill(errors.paymentDeadlineHours)} pr-16`} />
                    {!errors.paymentDeadlineHours && <span className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 text-lg text-neutral-500">jam</span>}
                  </Field>
                </div>
              </div>
              <p className="mt-4 text-[15px] text-neutral-600">
                Pesanan setelah cut-off dijadwalkan besok. Pesanan yang melewati batas bayar menjadi Kedaluwarsa dan stoknya dikembalikan.
              </p>
            </Section>

            <Section title="Jasa Rangkai" subtitle="Tarif tetap untuk buket custom">
              <Label>Tarif jasa rangkai</Label>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Field error={errors.assemblyFee} className="min-w-[220px] flex-1 sm:max-w-xs">
                  <span className="pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 text-lg text-neutral-900">Rp</span>
                  <input value={form.assemblyFee} onChange={set('assemblyFee')} inputMode="numeric" className={`${pill(errors.assemblyFee)} pl-14`} />
                </Field>
                <span className="flex items-center gap-4 text-lg text-neutral-700">
                  Aktif <Toggle label="Aktifkan jasa rangkai" checked={form.assemblyFeeEnabled} onChange={set('assemblyFeeEnabled')} />
                </span>
              </div>
            </Section>

            <Section title="Kode Unik Transfer" subtitle="Ditambahkan ke total agar transfer mudah dicocokkan">
              <Label>Rentang kode unik</Label>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className={`flex h-14 items-center gap-2 rounded-full border-2 bg-white px-6 text-lg ${errors.uniqueCode ? 'border-raspberry' : 'border-[#EEDFD8]'}`}>
                  Rp
                  <input aria-label="Kode unik minimum" value={form.uniqueCodeMin} onChange={set('uniqueCodeMin')} onFocus={() => setErrors((e) => ({ ...e, uniqueCode: undefined }))} inputMode="numeric" className="w-14 bg-transparent text-center outline-none" />
                  – Rp
                  <input aria-label="Kode unik maksimum" value={form.uniqueCodeMax} onChange={set('uniqueCodeMax')} onFocus={() => setErrors((e) => ({ ...e, uniqueCode: undefined }))} inputMode="numeric" className="w-16 bg-transparent text-center outline-none" />
                </div>
                <span className="flex items-center gap-4 text-lg text-neutral-700">
                  Aktif <Toggle label="Aktifkan kode unik" checked={form.uniqueCodeEnabled} onChange={set('uniqueCodeEnabled')} />
                </span>
              </div>
              {errors.uniqueCode && <p className="mt-2 px-2 text-sm text-raspberry">Rentang kode unik tidak valid (minimum harus ≤ maksimum, maks. 9999).</p>}
            </Section>
          </div>

          <Section
            title="Zona Tarif Ongkir"
            subtitle="Tarif diisi admin per zona pengiriman"
            action={
              <button type="button" onClick={() => setZoneModal({ zone: null })} className="whitespace-nowrap rounded-full bg-raspberry px-7 py-3 text-base font-semibold text-white hover:brightness-95">
                + Tambah Zona
              </button>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left">
                <thead>
                  <tr className="bg-[#FBE7EC] text-sm font-bold uppercase tracking-wide text-[#A1324F]">
                    <th className="rounded-l-2xl px-5 py-3">Zona</th>
                    <th className="px-5 py-3">Area</th>
                    <th className="px-5 py-3">Tarif</th>
                    <th className="rounded-r-2xl px-5 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3E2E6] text-lg">
                  {zones.map((z) => (
                    <tr key={z.id} className={z.active ? '' : 'opacity-50'}>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-neutral-900">{z.name}</td>
                      <td className="px-5 py-4 text-neutral-800">{z.area}</td>
                      <td className="whitespace-nowrap px-5 py-4 font-bold text-neutral-900">{formatRupiah(z.fee)}</td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <button type="button" aria-label={`Ubah ${z.name}`} onClick={() => setZoneModal({ zone: z })} className="mr-3 inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-spring-green text-spring-green hover:bg-sage">
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z" /></svg>
                        </button>
                        <button type="button" aria-label={`Hapus ${z.name}`} onClick={() => setZoneDelete(z)} className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#F3BFD0] text-raspberry hover:bg-blush">
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {zones.length === 0 && <p className="py-6 text-center text-neutral-500">Belum ada zona. Tambahkan zona agar ongkir bisa dihitung.</p>}
            </div>
            <p className="mt-6 text-[15px] text-neutral-600">Ongkir tidak dihitung otomatis lewat API kurir. Admin mengatur tarif tiap zona di sini.</p>
          </Section>
        </div>
      )}

      <div className="flex justify-end gap-4">
        <button
          type="button"
          onClick={() => {
            setForm(toForm(settings))
            setErrors({})
          }}
          className="h-14 w-48 rounded-full border-2 border-spring-green bg-white text-lg text-neutral-800 hover:bg-sage"
        >
          Batal
        </button>
        <button type="button" disabled={saving} onClick={save} className="h-14 w-60 rounded-full bg-raspberry text-lg text-white hover:brightness-95 disabled:opacity-60">
          {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </div>

      {zoneModal && (
        <ZoneModal
          zone={zoneModal.zone}
          onClose={() => setZoneModal(null)}
          onSaved={(saved, edited) => {
            setZones((list) => (edited ? list.map((z) => (z.id === saved.id ? saved : z)) : [...list, saved]))
            setZoneModal(null)
            setToast({ tone: 'success', title: edited ? 'Zona diperbarui' : 'Zona ditambahkan', message: `${saved.name} · ${formatRupiah(saved.fee)}` })
          }}
        />
      )}

      <AdminModal
        open={Boolean(zoneDelete)}
        tone="danger"
        title="Hapus zona ini?"
        description={zoneDelete ? `${zoneDelete.name} (${zoneDelete.area}) tidak bisa dipilih lagi di checkout. Pesanan lama tetap memakai tarif saat dibuat.` : ''}
        onClose={() => setZoneDelete(null)}
        labelledBy="zone-delete-title"
      >
        <div className="grid grid-cols-2 gap-4">
          <button type="button" onClick={() => setZoneDelete(null)} className={adminButton.outlineDanger}>Batal</button>
          <button type="button" onClick={deleteZone} className={adminButton.danger}>Ya, Hapus</button>
        </div>
      </AdminModal>

      <AdminToast toast={toast} onClose={closeToast} />
    </div>
  )
}
