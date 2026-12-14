import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AdminCard, AdminNotice, AdminPageTitle, AdminStatusBadge, ProductThumb } from '../../components/admin/AdminOrderUI'
import { Dropzone, Field, FormErrorPill, Toggle, formatThousands, inputClass, parseNumber, textareaClass } from '../../components/admin/AdminStockUI'
import { PRODUCT_CATEGORIES, adminProductService, fieldErrors } from '../../services/adminCatalogService'
import { resolveImage } from '../../services/productService'
import { formatRupiah } from '../../utils/format'

const MAX_BYTES = 4 * 1024 * 1024 // batas unggah backend (Vercel)
const MAX_PHOTOS = 6
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-12 w-12 text-raspberry" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
    </svg>
  )
}

const stockLabel = (stock, min) => (stock === null ? 'Tersedia' : stock <= 0 ? 'Habis' : stock <= min ? 'Menipis' : 'Tersedia')

export default function AdminProductFormPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [form, setForm] = useState({ name: '', category: '', price: '', description: '', stock: '', minStock: '5', active: true })
  const [existing, setExisting] = useState([]) // URL foto yang sudah tersimpan
  const [removed, setRemoved] = useState([]) // indeks foto tersimpan yang akan dihapus
  const [files, setFiles] = useState([]) // [{ file, url }]
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if (!editing) return
    adminProductService
      .get(id)
      .then((p) => {
        setProduct(p)
        setExisting(p.images ?? [])
        setForm({
          name: p.name, category: p.category, price: formatThousands(p.price), description: p.description ?? '',
          stock: String(p.stock), minStock: String(p.minStock), active: p.active,
        })
      })
      .catch((err) => setLoadError(err.message))
  }, [editing, id])

  // Lepas URL pratinjau hanya saat halaman ditutup (bukan tiap daftar foto berubah).
  const objectUrls = useRef([])
  useEffect(() => () => objectUrls.current.forEach((u) => URL.revokeObjectURL(u)), [])

  const set = (key) => (event) => {
    const value = event?.target ? event.target.value : event
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const keptExisting = existing.filter((_, i) => !removed.includes(i))
  const photoCount = keptExisting.length + files.length

  function addFiles(list) {
    const next = []
    let problem = ''
    for (const f of list) {
      if (!IMAGE_TYPES.includes(f.type)) problem = 'Foto harus JPG, PNG, atau WEBP.'
      else if (f.size > MAX_BYTES) problem = `${f.name} lebih dari 4 MB.`
      else if (photoCount + next.length >= MAX_PHOTOS) problem = `Maksimal ${MAX_PHOTOS} foto per produk.`
      else {
        const url = URL.createObjectURL(f)
        objectUrls.current.push(url)
        next.push({ file: f, url })
      }
    }
    setFiles((cur) => [...cur, ...next])
    setErrors((e) => ({ ...e, image: problem || undefined }))
  }

  function validate() {
    const e = {}
    const price = parseNumber(form.price)
    const stock = parseNumber(form.stock)
    const minStock = parseNumber(form.minStock)
    if (form.name.trim().length < 2) e.name = 'Nama produk wajib diisi'
    if (!form.category) e.category = 'Wajib dipilih'
    if (price === null) e.price = 'Wajib diisi'
    else if (Number.isNaN(price)) e.price = 'Harus berupa angka'
    else if (price < 0) e.price = 'Tidak boleh negatif'
    if (stock !== null && Number.isNaN(stock)) e.stock = 'Harus berupa angka'
    else if (stock < 0) e.stock = 'Tidak boleh negatif'
    if (minStock !== null && Number.isNaN(minStock)) e.minStock = 'Harus berupa angka'
    else if (minStock < 0) e.minStock = 'Tidak boleh negatif'
    setErrors(e)
    return { ok: Object.keys(e).length === 0, price, stock: stock ?? 0, minStock: minStock ?? 0 }
  }

  async function submit(event) {
    event.preventDefault()
    setServerError('')
    const v = validate()
    if (!v.ok) return
    setSaving(true)
    const hasVariants = product?.variants?.length > 0
    const payload = {
      name: form.name.trim(), category: form.category, price: Math.round(v.price), description: form.description.trim(),
      minStock: Math.round(v.minStock), active: form.active, ...(hasVariants ? {} : { stock: Math.round(v.stock) }),
    }
    try {
      const saved = editing ? await adminProductService.update(id, payload) : await adminProductService.create(payload)
      // Foto: hapus yang ditandai (dari indeks terbesar agar urutan tidak bergeser), lalu unggah yang baru satu per satu.
      const failed = []
      for (const index of [...removed].sort((a, b) => b - a)) {
        try { await adminProductService.removeImage(saved.id, index) } catch { failed.push('hapus foto') }
      }
      for (const f of files) {
        try { await adminProductService.addImage(saved.id, f.file) } catch (err) { failed.push(`${f.file.name}: ${err.message}`) }
      }
      navigate('/admin/produk', {
        state: {
          toast: failed.length
            ? { tone: 'error', title: 'Produk tersimpan, tapi ada foto yang gagal', message: failed.join(' · ') }
            : { tone: 'success', title: editing ? 'Produk berhasil diperbarui' : 'Produk berhasil ditambahkan', message: `${saved.name} sudah tampil di katalog.` },
        },
      })
    } catch (err) {
      setErrors(fieldErrors(err))
      setServerError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const errorCount = Object.values(errors).filter(Boolean).length
  const cover = useMemo(() => files[0]?.url ?? resolveImage(keptExisting[0]) ?? null, [files, keptExisting])
  const previewPrice = parseNumber(form.price)
  const previewStock = parseNumber(form.stock)
  const previewMin = parseNumber(form.minStock) ?? 0
  const hasVariants = product?.variants?.length > 0

  if (loadError) {
    return (
      <div className="space-y-4">
        <AdminNotice message={loadError} />
        <Link to="/admin/produk" className="font-semibold text-spring-green">← Daftar Produk</Link>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6 pb-16">
      <nav aria-label="Breadcrumb" className="text-base text-neutral-500">
        <Link to="/admin/produk" className="hover:underline">Produk</Link> /{' '}
        <span className="font-semibold text-neutral-800">{editing ? 'Ubah Produk' : 'Tambah Produk'}</span>
      </nav>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <AdminPageTitle>{editing ? 'Ubah Produk' : 'Tambah Produk'}</AdminPageTitle>
          <p className="mt-1 text-lg text-neutral-700">Isi data produk yang akan tampil di katalog pelanggan</p>
        </div>
        <FormErrorPill count={errorCount} message={!errorCount && serverError ? serverError : undefined} />
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(340px,1fr)]">
        <AdminCard className="space-y-5">
          <Field label="Nama produk" error={errors.name}>
            <input value={form.name} onChange={set('name')} maxLength={120} placeholder="Contoh: Buket Mawar Pink" className={inputClass(errors.name)} />
          </Field>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Kategori" error={errors.category}>
              <select value={form.category} onChange={set('category')} className={`${inputClass(errors.category)} appearance-none`}>
                <option value="">Pilih kategori</option>
                {PRODUCT_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
              <span aria-hidden="true" className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 text-neutral-600">⌄</span>
            </Field>
            <Field label="Harga" error={errors.price}>
              <span className="pointer-events-none absolute left-1 top-1 flex h-12 w-14 items-center justify-center rounded-full bg-blush text-base text-raspberry">Rp</span>
              <input
                value={form.price}
                inputMode="numeric"
                onChange={set('price')}
                onBlur={() => Number.isFinite(parseNumber(form.price)) && setForm((f) => ({ ...f, price: formatThousands(parseNumber(f.price)) }))}
                placeholder="350.000"
                className={`${inputClass(errors.price)} pl-20`}
              />
            </Field>
          </div>
          <Field label="Deskripsi">
            <textarea value={form.description} onChange={set('description')} maxLength={2000} placeholder="Ceritakan isi buket, ukuran, dan bahan yang dipakai." className={textareaClass} />
          </Field>
          <div className="grid gap-5 md:grid-cols-2">
            <Field
              label="Stok"
              error={errors.stock}
              hint={hasVariants ? 'Produk ini punya varian; stok dijumlah dari semua varian.' : 'Jumlah buket siap jual'}
            >
              <input value={form.stock} inputMode="numeric" disabled={hasVariants} onChange={set('stock')} placeholder="12" className={`${inputClass(errors.stock)} disabled:bg-[#F7F4EF]`} />
            </Field>
            <Field label="Ambang minimum stok" error={errors.minStock} hint="Peringatan muncul jika stok di bawah angka ini">
              <input value={form.minStock} inputMode="numeric" onChange={set('minStock')} placeholder="5" className={inputClass(errors.minStock)} />
            </Field>
          </div>
          <div className="mt-4 flex items-center justify-between gap-4 rounded-3xl border border-[#F6D3DE] bg-[#FDF0F4] px-8 py-5">
            <div>
              <p className="text-lg font-semibold text-neutral-900">Tampilkan di katalog</p>
              <p className="text-[15px] text-neutral-600">Jika stok 0, produk tetap tampil dengan tombol Pesan nonaktif.</p>
            </div>
            <Toggle label="Tampilkan di katalog" checked={form.active} onChange={set('active')} />
          </div>
        </AdminCard>

        <AdminCard>
          <p className="mb-3 text-base font-medium text-neutral-900">Foto produk</p>
          <Dropzone accept="image/jpeg,image/png,image/webp" multiple onFiles={addFiles} error={errors.image} title="Seret foto ke sini atau pilih file" note="JPG atau PNG, maksimal 4 MB per file">
            <UploadIcon />
          </Dropzone>
          <ul className="mt-5 flex flex-wrap gap-3">
            {existing.map((url, i) =>
              removed.includes(i) ? null : (
                <li key={url} className="group relative">
                  <ProductThumb src={resolveImage(url)} size="lg" className="h-24 w-24" />
                  <button type="button" onClick={() => setRemoved((r) => [...r, i])} aria-label="Hapus foto" className="absolute -right-2 -top-2 hidden h-7 w-7 rounded-full bg-raspberry text-white group-hover:block focus:block">×</button>
                </li>
              )
            )}
            {files.map((f, i) => (
              <li key={f.url} className="group relative">
                <ProductThumb src={f.url} size="lg" className="h-24 w-24" />
                <button type="button" onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))} aria-label="Hapus foto" className="absolute -right-2 -top-2 hidden h-7 w-7 rounded-full bg-raspberry text-white group-hover:block focus:block">×</button>
              </li>
            ))}
            {photoCount < MAX_PHOTOS && (
              <li>
                <label className="flex h-24 w-24 cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-[#EFA9C0] text-4xl text-raspberry hover:bg-blush">
                  +
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => { addFiles([...e.target.files]); e.target.value = '' }} />
                </label>
              </li>
            )}
          </ul>
          <p className="mt-3 text-[15px] text-neutral-600">Foto pertama menjadi foto utama di katalog.</p>
          {errors.image && <p className="mt-1 text-sm text-raspberry">{errors.image}</p>}

          <p className="mt-6 text-base font-medium text-neutral-900">Pratinjau di katalog</p>
          <div className="mt-3 flex items-center gap-6 rounded-3xl border border-[#F3E2E6] bg-white p-5">
            <ProductThumb src={cover} size="lg" className="h-36 w-36" />
            <div>
              <p className="font-display text-2xl font-bold text-neutral-900">{form.name || 'Nama produk'}</p>
              <p className="mt-1 text-lg font-bold text-neutral-800">{formatRupiah(Number.isFinite(previewPrice) ? previewPrice : 0)}</p>
              <AdminStatusBadge status={stockLabel(previewStock, previewMin)} className="mt-3" />
            </div>
          </div>
        </AdminCard>
      </div>

      <div className="flex justify-end gap-4">
        <Link to="/admin/produk" className="inline-flex h-14 w-48 items-center justify-center rounded-full border-2 border-spring-green bg-white text-lg text-neutral-800 hover:bg-sage">Batal</Link>
        <button
          type="submit"
          disabled={saving}
          className="h-14 w-56 rounded-full bg-gradient-to-r from-[#7C884C] to-[#E8A5AF] text-lg text-white transition hover:brightness-95 disabled:opacity-60"
        >
          {saving ? 'Menyimpan...' : 'Simpan Produk'}
        </button>
      </div>
    </form>
  )
}
