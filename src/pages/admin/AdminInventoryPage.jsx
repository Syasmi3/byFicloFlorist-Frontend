import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AdminBanner, AdminModal, AdminNotice, AdminPageTitle, AdminStatusBadge, AdminToast, adminButton } from '../../components/admin/AdminOrderUI'
import { Pager, SearchPill, StatCard, StatusPills, Stepper, Toggle } from '../../components/admin/AdminStockUI'
import { STOCK_STATUS, adminInventoryService } from '../../services/adminCatalogService'
import { formatRupiah } from '../../utils/format'
import { inventoryImage, swatchBg, swatchColor } from '../../utils/inventoryImage'

const PAGE_SIZE = 10

export function InventoryThumb({ item, size = 'h-16 w-16' }) {
  const src = inventoryImage(item)
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl ${size}`} style={{ background: swatchBg(item.category) }}>
      {src ? (
        <img src={src} alt="" className="h-full w-full object-contain p-1" loading="lazy" />
      ) : (
        <span className="h-1/2 w-1/2 rounded-full" style={{ background: swatchColor(item.category) }} />
      )}
    </span>
  )
}

export default function AdminInventoryPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const urlQ = new URLSearchParams(location.search).get('q') ?? ''
  const [query, setQuery] = useState({ q: urlQ, status: '', page: 1 })
  // kotak cari di header mengirim ?q=...
  useEffect(() => {
    setQuery((cur) => (cur.q === urlQ ? cur : { ...cur, q: urlQ, page: 1 }))
  }, [urlQ])
  const [data, setData] = useState({ items: [], total: 0, stats: {} })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [toast, setToast] = useState(location.state?.toast ?? null)
  const closeToast = useCallback(() => setToast(null), [])

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    setError('')
    try {
      const result = await adminInventoryService.list({ ...query, limit: PAGE_SIZE })
      setData({ items: result.items ?? [], total: result.total ?? 0, stats: result.stats ?? {} })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [query])

  useEffect(() => {
    load()
  }, [load])

  const replace = (updated) => setData((d) => ({ ...d, items: d.items.map((i) => (i.id === updated.id ? updated : i)) }))

  async function run(id, action, successToast) {
    setBusyId(id)
    try {
      const updated = await action()
      if (updated?.id) replace(updated)
      if (successToast) setToast({ tone: 'success', ...successToast })
      load(true) // perbarui kartu statistik
    } catch (err) {
      setToast({ tone: 'error', title: 'Perubahan gagal disimpan', message: err.message })
    } finally {
      setBusyId(null)
    }
  }

  async function confirmDelete() {
    const item = toDelete
    setBusyId(item.id)
    try {
      await adminInventoryService.remove(item.id)
      setToDelete(null)
      setToast({ tone: 'success', title: 'Item berhasil dihapus', message: `${item.name} tidak lagi muncul di game.` })
      load(true)
    } catch (err) {
      setToDelete(null)
      setToast({ tone: 'error', title: 'Item tidak dapat dihapus', message: err.message })
    } finally {
      setBusyId(null)
    }
  }

  const s = data.stats
  const pills = [
    { value: '', label: 'Semua', count: s.total },
    { value: 'available', label: 'Tersedia', count: s.available },
    { value: 'low', label: 'Menipis', count: s.low },
    { value: 'out', label: 'Habis', count: s.out },
  ]

  return (
    <div className="space-y-6 pb-24">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <AdminPageTitle>Inventaris &amp; Stok</AdminPageTitle>
          <p className="mt-1 text-lg text-neutral-600">
            Kelola harga, stok, dan ambang minimum item. Item aktif otomatis tampil di game Create Your Bouquet.
          </p>
        </div>
        <Link to="/admin/inventaris/tambah" className="rounded-full bg-spring-green px-8 py-4 text-lg font-semibold text-white hover:brightness-95">
          + Tambah Item
        </Link>
      </header>

      {(s.low > 0 || s.out > 0) && (
        <AdminBanner>
          {s.low} item stok menipis dan {s.out} item habis. Item yang habis otomatis disembunyikan dari game Create Your Bouquet.
        </AdminBanner>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total Item" value={s.total ?? '—'} note="Terdaftar di inventaris" />
        <StatCard label="Stok Menipis" value={s.low ?? '—'} note="Di bawah ambang minimum" tone="yellow" valueClass="text-[#9A6412]" />
        <StatCard label="Stok Habis" value={s.out ?? '—'} note="Disembunyikan dari game" tone="pink" valueClass="text-raspberry" />
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <SearchPill key={urlQ} value={urlQ} placeholder="Cari nama item atau kategori..." onSearch={(q) => setQuery((cur) => ({ ...cur, q, page: 1 }))} />
        <StatusPills options={pills} value={query.status} onChange={(status) => setQuery((cur) => ({ ...cur, status, page: 1 }))} />
      </div>

      <AdminNotice message={error} />

      <div className="overflow-hidden rounded-3xl border border-[#F3E2E6] bg-[#FFFDFB] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] text-left">
            <thead className="bg-[#FBE7EC] text-[17px] text-brand-green">
              <tr>
                {['Item', 'Harga', 'Stok Tersedia', 'Dikunci', 'Ambang', 'Status', 'Tampil di Game', 'Aksi'].map((h, i) => (
                  <th key={h} className={`py-5 font-semibold ${i === 0 ? 'px-8' : 'px-3'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E2E6]">
              {data.items.map((item) => (
                <tr key={item.id} className={busyId === item.id ? 'opacity-60' : ''}>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-4">
                      <InventoryThumb item={item} />
                      <div>
                        <p className="whitespace-nowrap text-lg font-semibold text-neutral-900">{item.name}</p>
                        <p className="text-[15px] text-neutral-500">{item.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-lg text-neutral-800">{formatRupiah(item.price)}</td>
                  <td className="px-3 py-4">
                    <Stepper
                      label={item.name}
                      value={item.stock}
                      tone={item.status === 'available' ? 'normal' : item.status}
                      disabled={busyId === item.id}
                      onChange={(delta) => run(item.id, () => adminInventoryService.adjust(item.id, delta))}
                    />
                  </td>
                  <td className="px-3 py-4 text-lg text-neutral-500" title="Tertahan di pesanan yang belum dibayar/diverifikasi">{item.locked}</td>
                  <td className="px-3 py-4 text-lg text-neutral-500">{item.minStock}</td>
                  <td className="px-3 py-4">
                    <AdminStatusBadge status={STOCK_STATUS[item.status]?.label ?? item.status} size="sm" className="font-semibold" />
                  </td>
                  <td className="px-3 py-4">
                    <Toggle
                      label={`Tampilkan ${item.name} di game`}
                      checked={item.showInGame}
                      disabled={busyId === item.id || item.stock === 0}
                      showText={['Aktif', 'Tersembunyi']}
                      onChange={(active) => run(item.id, () => adminInventoryService.update(item.id, { active }))}
                    />
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-lg font-semibold">
                    <button type="button" onClick={() => navigate(`/admin/inventaris/${item.id}/ubah`, { state: { item } })} className="mr-5 text-spring-green hover:underline">
                      Ubah
                    </button>
                    <button type="button" onClick={() => setToDelete(item)} className="text-raspberry hover:underline">
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {loading && data.items.length === 0 && <p className="px-8 py-10 text-center text-neutral-600" role="status">Memuat inventaris...</p>}
        {!loading && data.items.length === 0 && <p className="px-8 py-10 text-center text-neutral-600">Tidak ada item yang cocok.</p>}
      </div>

      <p className="text-[15px] leading-6 text-neutral-500">
        Dikunci = stok yang tertahan di pesanan Menunggu Pembayaran atau Menunggu Verifikasi. Stok dilepas otomatis bila pesanan Kedaluwarsa atau
        Ditolak. Gunakan – dan + untuk memperbarui stok dengan cepat.
      </p>

      <Pager page={query.page} pageSize={PAGE_SIZE} total={data.total} onPage={(page) => setQuery((cur) => ({ ...cur, page }))} />

      <AdminModal
        open={Boolean(toDelete)}
        tone="danger"
        title="Hapus item ini?"
        description={toDelete ? `${toDelete.name} akan dihapus dari inventaris dan tidak lagi muncul di game Create Your Bouquet.` : ''}
        onClose={() => !busyId && setToDelete(null)}
        labelledBy="delete-item-title"
      >
        <p className="rounded-2xl bg-[#FCEFD3] px-6 py-4 text-[15px] font-medium text-[#8A5A0B]">
          Item yang masih dikunci di pesanan aktif tidak dapat dihapus. Tindakan ini tidak bisa dibatalkan.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-4">
          <button type="button" disabled={Boolean(busyId)} onClick={() => setToDelete(null)} className={adminButton.outlineDanger}>Batal</button>
          <button type="button" disabled={Boolean(busyId)} onClick={confirmDelete} className={adminButton.danger}>
            {busyId ? 'Menghapus...' : 'Ya, Hapus'}
          </button>
        </div>
      </AdminModal>

      <AdminToast toast={toast} onClose={closeToast} />
    </div>
  )
}
