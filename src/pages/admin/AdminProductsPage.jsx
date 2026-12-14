import { useCallback, useEffect, useState } from 'react'
import { AdminCard, AdminNotice } from '../../components/admin/AdminOrderUI'
import {
  NumberCell,
  Pager,
  StockBadge,
  StockSearch,
  StockStats,
  StockStatusTabs,
  Toggle,
  ghostBtn,
  inputClass,
  primaryBtn,
} from '../../components/admin/AdminStockUI'
import { PRODUCT_CATEGORIES, adminProductService } from '../../services/adminCatalogService'
import { formatRupiah } from '../../utils/format'

const PAGE_SIZE = 20
const emptyForm = { name: '', category: 'hand-bouquet', price: '', stock: '', minStock: '3', image: '', ingredients: '' }

// Produk katalog. Stok di sini sama dengan yang dilihat pelanggan di /catalog:
// stok 0 = tombol Pesan nonaktif, "Sembunyikan" = tidak tampil di katalog.
export default function AdminProductsPage() {
  const [data, setData] = useState({ items: [], total: 0, stats: null })
  const [query, setQuery] = useState({ q: '', status: '', page: 1 })
  const [drafts, setDrafts] = useState({})
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminProductService.list({ ...query, limit: PAGE_SIZE, sort: 'name-asc' })
      setData({ items: res.items ?? [], total: res.total ?? 0, stats: res.stats })
      setDrafts({})
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [query])

  useEffect(() => { load() }, [load])

  const onSearch = useCallback((q) => setQuery((prev) => (prev.q === q ? prev : { ...prev, q, page: 1 })), [])

  const draftOf = (p) => drafts[p.id] ?? { price: String(p.price), stock: String(p.stock), minStock: String(p.minStock) }
  const setDraft = (p, key, value) => setDrafts((prev) => ({ ...prev, [p.id]: { ...draftOf(p), [key]: value } }))
  const changed = (p) => {
    const d = drafts[p.id]
    return d && (Number(d.price) !== p.price || Number(d.stock) !== p.stock || Number(d.minStock) !== p.minStock)
  }

  async function run(id, action, successMessage) {
    setBusyId(id)
    setError('')
    setNotice('')
    try {
      await action()
      setNotice(successMessage)
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  function save(p) {
    const d = draftOf(p)
    const payload = { price: Number(d.price), minStock: Number(d.minStock) }
    if (!p.variants?.length) payload.stock = Number(d.stock)
    if ([payload.price, payload.minStock, payload.stock ?? 0].some((n) => !Number.isInteger(n) || n < 0)) {
      setError('Harga, stok, dan minimum stok harus angka bulat 0 atau lebih.')
      return
    }
    run(p.id, () => adminProductService.update(p.id, payload), `Perubahan "${p.name}" disimpan. Katalog pelanggan ikut berubah.`)
  }

  function toggleActive(p, active) {
    run(p.id, () => adminProductService.update(p.id, { active }), active ? `"${p.name}" ditampilkan di katalog.` : `"${p.name}" disembunyikan dari katalog.`)
  }

  function remove(p) {
    if (!window.confirm(`Hapus produk "${p.name}" dari katalog? Pesanan lama tidak terpengaruh.`)) return
    run(p.id, () => adminProductService.remove(p.id), `"${p.name}" dihapus.`)
  }

  async function create(event) {
    event.preventDefault()
    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock || 0),
      minStock: Number(form.minStock || 0),
      ...(form.image.trim() ? { image: form.image.trim() } : {}),
      ...(form.ingredients.trim() ? { ingredients: form.ingredients.trim() } : {}),
    }
    if (payload.name.length < 2 || !Number.isInteger(payload.price) || payload.price < 0) {
      setError('Isi nama produk (min. 2 huruf) dan harga yang valid.')
      return
    }
    await run('new', () => adminProductService.create(payload), `Produk "${payload.name}" ditambahkan ke katalog.`)
    setForm(emptyForm)
    setShowForm(false)
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-green">Katalog toko</p>
          <h1 className="mt-1 font-display text-3xl italic text-raspberry">Produk</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Stok dan harga di sini sama dengan yang dilihat pelanggan di halaman katalog.
          </p>
        </div>
        <button type="button" className={primaryBtn} onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Tutup form' : '+ Tambah produk'}
        </button>
      </header>

      <StockStats stats={data.stats} labelTotal="Total Produk" />
      <AdminNotice message={error} />
      <AdminNotice message={notice} tone="success" />

      {showForm && (
        <AdminCard title="Tambah produk">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium">Nama produk
              <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label className="text-sm font-medium">Kategori
              <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {PRODUCT_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium">Harga (Rp)
              <input className={inputClass} type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            </label>
            <label className="text-sm font-medium">Stok awal
              <input className={inputClass} type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </label>
            <label className="text-sm font-medium">Minimum stok (peringatan menipis)
              <input className={inputClass} type="number" min="0" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} />
            </label>
            <label className="text-sm font-medium">Link foto (opsional)
              <input className={inputClass} value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://..." />
            </label>
            <label className="text-sm font-medium sm:col-span-2">Isi bunga (opsional)
              <input className={inputClass} value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} placeholder="Mawar merah, Baby's Breath, ..." />
            </label>
            <div className="sm:col-span-2">
              <button type="submit" className={primaryBtn} disabled={busyId === 'new'}>
                {busyId === 'new' ? 'Menyimpan...' : 'Simpan produk'}
              </button>
            </div>
          </form>
        </AdminCard>
      )}

      <AdminCard className="p-3 sm:p-5">
        <div className="flex flex-col gap-3">
          <StockStatusTabs withHidden value={query.status} onChange={(status) => setQuery((p) => ({ ...p, status, page: 1 }))} />
          <StockSearch onSearch={onSearch} placeholder="Cari nama atau ID produk" />
        </div>

        {loading && <p className="mt-4 text-sm text-neutral-600" role="status">Memuat produk...</p>}
        {!loading && data.items.length === 0 && <p className="mt-4 text-sm text-neutral-600">Tidak ada produk.</p>}

        {data.items.length > 0 && (
          <div className="mt-4 overflow-x-auto rounded-xl border border-moss">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-ivory text-xs font-semibold text-neutral-600">
                <tr>
                  <th className="px-3 py-3">Produk</th>
                  <th className="px-3 py-3">Harga</th>
                  <th className="px-3 py-3">Stok</th>
                  <th className="px-3 py-3">Min.</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Katalog</th>
                  <th className="px-3 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-moss">
                {data.items.map((p) => {
                  const d = draftOf(p)
                  const busy = busyId === p.id
                  return (
                    <tr key={p.id} className={p.active ? '' : 'opacity-60'}>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          {p.image ? (
                            <img src={p.image} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" loading="lazy" />
                          ) : (
                            <div className="h-12 w-12 shrink-0 rounded-lg bg-ivory" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-neutral-900">{p.name}</p>
                            <p className="text-xs text-neutral-500">{p.categoryLabel} · {p.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <NumberCell label={`Harga ${p.name}`} value={d.price} onChange={(v) => setDraft(p, 'price', v)} disabled={busy} width="w-28" />
                        <p className="mt-1 text-xs text-neutral-500">{formatRupiah(Number(d.price) || 0)}</p>
                      </td>
                      <td className="px-3 py-3">
                        <NumberCell label={`Stok ${p.name}`} value={d.stock} onChange={(v) => setDraft(p, 'stock', v)} disabled={busy || p.variants?.length > 0} width="w-20" />
                        {p.variants?.length > 0 && <p className="mt-1 text-xs text-neutral-500">Dari varian</p>}
                      </td>
                      <td className="px-3 py-3">
                        <NumberCell label={`Minimum stok ${p.name}`} value={d.minStock} onChange={(v) => setDraft(p, 'minStock', v)} disabled={busy} width="w-16" />
                      </td>
                      <td className="px-3 py-3"><StockBadge status={p.status} /></td>
                      <td className="px-3 py-3">
                        <Toggle checked={p.active} disabled={busy} onChange={(v) => toggleActive(p, v)} label={p.active ? 'Tampil' : 'Disembunyikan'} />
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button type="button" className={primaryBtn} disabled={busy || !changed(p)} onClick={() => save(p)}>
                            {busy ? '...' : 'Simpan'}
                          </button>
                          <button type="button" className={ghostBtn} disabled={busy} onClick={() => remove(p)}>Hapus</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pager page={query.page} pageSize={PAGE_SIZE} total={data.total} onPage={(page) => setQuery((p) => ({ ...p, page }))} />
      </AdminCard>
    </div>
  )
}
