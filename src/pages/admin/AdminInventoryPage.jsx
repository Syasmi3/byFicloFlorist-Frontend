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
import { INVENTORY_CATEGORIES, adminInventoryService } from '../../services/adminCatalogService'
import { formatRupiah } from '../../utils/format'

const PAGE_SIZE = 20
const emptyForm = { name: '', category: INVENTORY_CATEGORIES[0], price: '', stock: '', minStock: '5' }

// Inventaris bahan (bunga, daun, pita, pembungkus, aksesori).
// Ini stok yang dipakai game Create Your Bouquet: item habis otomatis hilang dari game.
export default function AdminInventoryPage() {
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
      const res = await adminInventoryService.list({ ...query, limit: PAGE_SIZE })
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

  const draftOf = (it) => drafts[it.id] ?? { price: String(it.price), stock: String(it.stock), minStock: String(it.minStock) }
  const setDraft = (it, key, value) => setDrafts((prev) => ({ ...prev, [it.id]: { ...draftOf(it), [key]: value } }))
  const changed = (it) => {
    const d = drafts[it.id]
    return d && (Number(d.price) !== it.price || Number(d.stock) !== it.stock || Number(d.minStock) !== it.minStock)
  }

  // Ganti satu baris saja setelah aksi kecil (+/−), supaya tabel tidak berkedip.
  const replaceItem = (updated) =>
    setData((prev) => ({ ...prev, items: prev.items.map((i) => (i.id === updated.id ? updated : i)) }))

  async function run(id, action, successMessage, { reload = true } = {}) {
    setBusyId(id)
    setError('')
    setNotice('')
    try {
      const result = await action()
      if (successMessage) setNotice(successMessage)
      if (reload) await load()
      else if (result?.id) replaceItem(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  function adjust(it, delta) {
    setDrafts((prev) => {
      const next = { ...prev }
      delete next[it.id]
      return next
    })
    run(it.id, () => adminInventoryService.adjust(it.id, delta), '', { reload: false })
  }

  function save(it) {
    const d = draftOf(it)
    const payload = { price: Number(d.price), stock: Number(d.stock), minStock: Number(d.minStock) }
    if (Object.values(payload).some((n) => !Number.isInteger(n) || n < 0)) {
      setError('Harga, stok, dan minimum stok harus angka bulat 0 atau lebih.')
      return
    }
    run(it.id, () => adminInventoryService.update(it.id, payload), `Perubahan "${it.name}" disimpan.`)
  }

  function toggleActive(it, active) {
    run(it.id, () => adminInventoryService.update(it.id, { active }), active ? `"${it.name}" ditampilkan di game.` : `"${it.name}" disembunyikan dari game.`)
  }

  function remove(it) {
    if (!window.confirm(`Hapus "${it.name}" dari inventaris?`)) return
    run(it.id, () => adminInventoryService.remove(it.id), `"${it.name}" dihapus.`)
  }

  async function create(event) {
    event.preventDefault()
    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock || 0),
      minStock: Number(form.minStock || 0),
    }
    if (payload.name.length < 2 || !Number.isInteger(payload.price) || payload.price < 0) {
      setError('Isi nama item (min. 2 huruf) dan harga satuan yang valid.')
      return
    }
    await run('new', () => adminInventoryService.create(payload), `"${payload.name}" ditambahkan ke inventaris.`)
    setForm(emptyForm)
    setShowForm(false)
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-green">Bahan rangkai</p>
          <h1 className="mt-1 font-display text-3xl italic text-raspberry">Inventaris</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Stok bahan untuk game Create Your Bouquet. Item yang habis otomatis tidak muncul di game.
          </p>
        </div>
        <button type="button" className={primaryBtn} onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Tutup form' : '+ Tambah item'}
        </button>
      </header>

      <StockStats stats={data.stats} labelTotal="Total Item" />
      <AdminNotice message={error} />
      <AdminNotice message={notice} tone="success" />

      {showForm && (
        <AdminCard title="Tambah item inventaris">
          <form onSubmit={create} className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium">Nama item
              <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label className="text-sm font-medium">Kategori
              <select className={inputClass} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {INVENTORY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium">Harga satuan (Rp)
              <input className={inputClass} type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            </label>
            <label className="text-sm font-medium">Stok awal
              <input className={inputClass} type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </label>
            <label className="text-sm font-medium">Minimum stok
              <input className={inputClass} type="number" min="0" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: e.target.value })} />
            </label>
            <div className="flex items-end">
              <button type="submit" className={primaryBtn} disabled={busyId === 'new'}>
                {busyId === 'new' ? 'Menyimpan...' : 'Simpan item'}
              </button>
            </div>
          </form>
        </AdminCard>
      )}

      <AdminCard className="p-3 sm:p-5">
        <div className="flex flex-col gap-3">
          <StockStatusTabs value={query.status} onChange={(status) => setQuery((p) => ({ ...p, status, page: 1 }))} />
          <StockSearch onSearch={onSearch} placeholder="Cari nama atau kategori bahan" />
        </div>

        {loading && <p className="mt-4 text-sm text-neutral-600" role="status">Memuat inventaris...</p>}
        {!loading && data.items.length === 0 && <p className="mt-4 text-sm text-neutral-600">Tidak ada item.</p>}

        {data.items.length > 0 && (
          <div className="mt-4 overflow-x-auto rounded-xl border border-moss">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-ivory text-xs font-semibold text-neutral-600">
                <tr>
                  <th className="px-3 py-3">Item</th>
                  <th className="px-3 py-3">Harga satuan</th>
                  <th className="px-3 py-3">Stok</th>
                  <th className="px-3 py-3">Min.</th>
                  <th className="px-3 py-3">Dipesan / Terjual</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Game</th>
                  <th className="px-3 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-moss">
                {data.items.map((it) => {
                  const d = draftOf(it)
                  const busy = busyId === it.id
                  return (
                    <tr key={it.id} className={it.active ? '' : 'opacity-60'}>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          {it.image ? (
                            <img src={it.image} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-ivory object-contain" loading="lazy" />
                          ) : (
                            <div className="h-12 w-12 shrink-0 rounded-lg bg-ivory" />
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-neutral-900">{it.name}</p>
                            <p className="text-xs text-neutral-500">{it.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <NumberCell label={`Harga ${it.name}`} value={d.price} onChange={(v) => setDraft(it, 'price', v)} disabled={busy} width="w-24" />
                        <p className="mt-1 text-xs text-neutral-500">{formatRupiah(Number(d.price) || 0)}</p>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1">
                          <button type="button" className={ghostBtn} disabled={busy || it.stock <= 0} onClick={() => adjust(it, -1)} aria-label={`Kurangi stok ${it.name}`}>−</button>
                          <NumberCell label={`Stok ${it.name}`} value={d.stock} onChange={(v) => setDraft(it, 'stock', v)} disabled={busy} width="w-16" />
                          <button type="button" className={ghostBtn} disabled={busy} onClick={() => adjust(it, 1)} aria-label={`Tambah stok ${it.name}`}>+</button>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <NumberCell label={`Minimum stok ${it.name}`} value={d.minStock} onChange={(v) => setDraft(it, 'minStock', v)} disabled={busy} width="w-16" />
                      </td>
                      <td className="px-3 py-3 text-xs text-neutral-700">
                        {it.locked} dipesan<br />{it.sold} terjual
                      </td>
                      <td className="px-3 py-3"><StockBadge status={it.status} /></td>
                      <td className="px-3 py-3">
                        <Toggle checked={it.active} disabled={busy} onChange={(v) => toggleActive(it, v)} label={it.showInGame ? 'Tampil' : it.active ? 'Habis' : 'Disembunyikan'} />
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button type="button" className={primaryBtn} disabled={busy || !changed(it)} onClick={() => save(it)}>
                            {busy ? '...' : 'Simpan'}
                          </button>
                          <button type="button" className={ghostBtn} disabled={busy || it.locked > 0} onClick={() => remove(it)} title={it.locked > 0 ? 'Sedang dipakai pesanan aktif' : ''}>
                            Hapus
                          </button>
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
