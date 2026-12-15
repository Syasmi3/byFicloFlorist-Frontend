import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AdminCard, AdminNotice, AdminPageTitle, adminButton } from '../../components/admin/AdminOrderUI'
import { Dropzone, Field, FormErrorPill, Toggle, formatThousands, parseNumber } from '../../components/admin/AdminStockUI'
import { INVENTORY_CATEGORIES, adminInventoryService, fieldErrors } from '../../services/adminCatalogService'
import { formatRupiah } from '../../utils/format'
import { InventoryThumb } from './AdminInventoryPage'

const MAX_BYTES = 4 * 1024 * 1024 // batas unggah backend (Vercel)
const boxClass = (error) =>
  `h-14 w-full rounded-2xl border-2 bg-[#FCF6F3] px-6 text-base text-neutral-900 outline-none transition placeholder:text-neutral-400 ${
    error ? 'border-raspberry !pr-[48%] text-raspberry' : 'border-[#F3E2E6] focus:border-spring-green'
  }`

// Cari satu item lewat daftar (backend belum punya GET /admin/inventory/:id).
async function findItem(id) {
  for (let page = 1; page <= 10; page += 1) {
    const res = await adminInventoryService.list({ page, limit: 50 })
    const hit = res.items?.find((i) => i.id === id)
    if (hit) return hit
    if (page * 50 >= (res.total ?? 0)) break
  }
  return null
}

export default function AdminInventoryFormPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  const location = useLocation()
  const navigate = useNavigate()
  const [item, setItem] = useState(location.state?.item ?? null)
  const [form, setForm] = useState({ name: '', category: '', price: '', stock: '', minStock: '10', active: true })
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if (!editing) return
    const fill = (it) => {
      setItem(it)
      setForm({ name: it.name, category: it.category, price: String(it.price), stock: String(it.stock), minStock: String(it.minStock), active: it.active })
    }
    if (item?.id === id) fill(item)
    else findItem(id).then((it) => (it ? fill(it) : setLoadError('Item tidak ditemukan.'))).catch((e) => setLoadError(e.message))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  useEffect(() => {
    if (!file) return undefined
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const set = (key) => (event) => {
    const value = event?.target ? event.target.value : event
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function pickFile([f]) {
    if (!f) return
    if (!['image/png', 'image/webp'].includes(f.type)) return setErrors((e) => ({ ...e, image: 'Gambar harus PNG (latar transparan) atau WEBP.' }))
    if (f.size > MAX_BYTES) return setErrors((e) => ({ ...e, image: 'Ukuran gambar maksimal 4 MB.' }))
    setErrors((e) => ({ ...e, image: undefined }))
    setFile(f)
  }

  function validate() {
    const e = {}
    const price = parseNumber(form.price)
    const stock = parseNumber(form.stock)
    const minStock = parseNumber(form.minStock)
    if (form.name.trim().length < 2) e.name = 'Nama item wajib diisi'
    if (!form.category) e.category = 'Wajib dipilih'
    if (price === null) e.price = 'Wajib diisi'
    else if (Number.isNaN(price)) e.price = 'Harus berupa angka'
    else if (price < 0) e.price = 'Tidak boleh negatif'
    if (stock !== null && Number.isNaN(stock)) e.stock = 'Harus berupa angka'
    else if (stock < 0) e.stock = 'Tidak boleh negatif'
    if (minStock !== null && Number.isNaN(minStock)) e.minStock = 'Harus berupa angka'
    else if (minStock < 0) e.minStock = 'Tidak boleh negatif'
    if (!editing && !file) e.image = 'Gambar PNG item wajib diunggah (PNG/WEBP, maks. 4 MB)'
    setErrors(e)
    return { ok: Object.keys(e).length === 0, price, stock: stock ?? 0, minStock: minStock ?? 0 }
  }

  async function submit(event) {
    event.preventDefault()
    setServerError('')
    const v = validate()
    if (!v.ok) return
    setSaving(true)
    const payload = { name: form.name.trim(), category: form.category, price: Math.round(v.price), stock: Math.round(v.stock), minStock: Math.round(v.minStock), active: form.active }
    try {
      let saved = editing ? await adminInventoryService.update(id, payload) : await adminInventoryService.create(payload)
      if (file) saved = await adminInventoryService.uploadImage(saved.id, file)
      navigate('/admin/inventaris', {
        state: { toast: { tone: 'success', title: editing ? 'Item berhasil diperbarui' : 'Item berhasil ditambahkan', message: `${saved.name} siap dipakai di game.` } },
      })
    } catch (err) {
      setErrors(Object.fromEntries(Object.entries(fieldErrors(err)).map(([k, m]) => [k === 'delta' ? 'stock' : k, m])))
      setServerError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const errorCount = Object.values(errors).filter(Boolean).length
  const previewItem = useMemo(
    () => ({ ...(item ?? {}), category: form.category, image: preview ?? item?.image, assetKey: preview ? null : item?.assetKey }),
    [item, form.category, preview]
  )

  if (loadError) {
    return (
      <div className="space-y-4">
        <AdminNotice message={loadError} />
        <Link to="/admin/inventaris" className="font-semibold text-spring-green">← Daftar Inventaris</Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6 pb-16">
      <Link to="/admin/inventaris" className="inline-block text-lg font-semibold text-spring-green hover:underline">← Daftar Inventaris</Link>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <AdminPageTitle>{editing ? 'Ubah Item' : 'Tambah Item'}</AdminPageTitle>
          <p className="mt-1 text-lg text-neutral-600">Harga dan stok yang diisi di sini dipakai langsung oleh game Create Your Bouquet.</p>
        </div>
        <FormErrorPill count={errorCount} message={!errorCount && serverError ? serverError : undefined} />
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(340px,1fr)]">
        <AdminCard title="Detail Item">
          <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
            <Field label="Nama item" error={errors.name}>
              <input value={form.name} onChange={set('name')} maxLength={100} placeholder="Contoh: Mawar Pink" className={boxClass(errors.name)} />
            </Field>
            <Field label="Kategori" error={errors.category}>
              <select value={form.category} onChange={set('category')} className={`${boxClass(errors.category)} appearance-none`}>
                <option value="">Pilih kategori</option>
                {INVENTORY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <span aria-hidden="true" className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 text-xs text-neutral-600">▼</span>
            </Field>
            <Field label="Harga satuan" error={errors.price} hint="Dipakai game untuk menghitung harga buket otomatis.">
              <input
                value={form.price}
                inputMode="numeric"
                onChange={set('price')}
                onBlur={() => Number.isFinite(parseNumber(form.price)) && setForm((f) => ({ ...f, price: formatThousands(parseNumber(f.price)) }))}
                placeholder="Rp 15.000"
                className={boxClass(errors.price)}
              />
            </Field>
            <Field label={editing ? 'Stok tersedia' : 'Stok awal'} error={errors.stock} hint="Jumlah tersedia, di luar stok yang dikunci pesanan.">
              <input value={form.stock} inputMode="numeric" onChange={set('stock')} placeholder="48" className={boxClass(errors.stock)} />
            </Field>
            <Field label="Ambang minimum" error={errors.minStock} hint="Peringatan stok menipis muncul saat stok ≤ ambang.">
              <input value={form.minStock} inputMode="numeric" onChange={set('minStock')} placeholder="10" className={boxClass(errors.minStock)} />
            </Field>
            <div>
              <p className="mb-2 text-base font-medium text-neutral-900">Tampil di game</p>
              <div className="flex h-14 items-center">
                <Toggle label="Tampil di game" checked={form.active} onChange={set('active')} showText={['Aktif', 'Nonaktif']} />
              </div>
              <p className="mt-2 text-sm text-neutral-500">Stok 0 otomatis menyembunyikan item dari game.</p>
            </div>
          </div>
        </AdminCard>

        <AdminCard title="Gambar untuk Game" className={errors.image ? 'border-2 border-raspberry' : ''}>
          <Dropzone
            accept="image/png,image/webp"
            onFiles={pickFile}
            error={errors.image}
            title={file ? file.name : 'Seret file PNG ke sini'}
            note={file ? 'Klik untuk mengganti gambar' : 'atau klik untuk memilih file · PNG latar transparan · maks. 4 MB'}
          />
          <p className="mt-6 text-base font-medium text-neutral-900">Pratinjau di game</p>
          <div className="mt-3 flex items-center gap-5">
            <InventoryThumb item={previewItem} size="h-24 w-24" />
            <div>
              <p className="text-lg font-semibold text-neutral-900">{form.name || 'Nama item'}</p>
              <p className="text-[15px] text-neutral-500">
                {formatRupiah(parseNumber(form.price) || 0)} · stok {parseNumber(form.stock) || 0}
              </p>
            </div>
          </div>
          {errors.image && <p className="mt-4 text-sm text-raspberry">{errors.image}</p>}
        </AdminCard>
      </div>

      <div className="flex justify-end gap-4">
        <Link to="/admin/inventaris" className={adminButton.outlineDanger.replace('w-full', 'w-44')}>Batal</Link>
        <button type="submit" disabled={saving} className={adminButton.primary.replace('w-full', 'w-56')}>
          {saving ? 'Menyimpan...' : 'Simpan Item'}
        </button>
      </div>
    </form>
  )
}
