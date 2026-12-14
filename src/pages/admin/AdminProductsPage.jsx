import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AdminBanner, AdminModal, AdminNotice, AdminPageTitle, AdminStatusBadge, AdminToast, ProductThumb, adminButton } from '../../components/admin/AdminOrderUI'
import { Pager, SearchPill, StatCard, StatusPills, Stepper, Toggle } from '../../components/admin/AdminStockUI'
import { STOCK_STATUS, adminProductService } from '../../services/adminCatalogService'
import { resolveImage } from '../../services/productService'
import { formatRupiah } from '../../utils/format'

const PAGE_SIZE = 10

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
    </svg>
  )
}

export default function AdminProductsPage() {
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
      const result = await adminProductService.list({ ...query, sort: 'name-asc', limit: PAGE_SIZE })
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

  async function run(product, payload) {
    setBusyId(product.id)
    try {
      const updated = await adminProductService.update(product.id, payload)
      setData((d) => ({ ...d, items: d.items.map((p) => (p.id === updated.id ? updated : p)) }))
      load(true)
    } catch (err) {
      setToast({ tone: 'error', title: 'Perubahan gagal disimpan', message: err.message })
    } finally {
      setBusyId(null)
    }
  }

  async function confirmDelete() {
    const product = toDelete
    setBusyId(product.id)
    try {
      await adminProductService.remove(product.id)
      setToDelete(null)
      setToast({ tone: 'success', title: 'Produk berhasil dihapus', message: `${product.name} sudah tidak tampil di katalog.` })
      load(true)
    } catch (err) {
      setToDelete(null)
      setToast({ tone: 'error', title: 'Produk gagal dihapus', message: err.message })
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
    { value: 'hidden', label: 'Disembunyikan' },
  ]

  return (
    <div className="space-y-6 pb-24">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <AdminPageTitle>Produk</AdminPageTitle>
          <p className="mt-1 text-lg text-neutral-600">Kelola katalog produk, stok, dan kategori toko</p>
        </div>
        <Link to="/admin/produk/tambah" className="rounded-full bg-spring-green px-8 py-4 text-lg font-semibold text-white hover:brightness-95">
          + Tambah Produk
        </Link>
      </header>

      {(s.low > 0 || s.out > 0) && (
        <AdminBanner>
          {s.low} produk stok menipis dan {s.out} produk habis. Produk habis tetap tampil di katalog dengan tombol Pesan nonaktif.
        </AdminBanner>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total Produk" value={s.total ?? '—'} note={`${s.available ?? 0} tersedia di katalog`} />
        <StatCard label="Stok Menipis" value={s.low ?? '—'} note="Di bawah ambang minimum" tone="yellow" valueClass="text-[#9A6412]" />
        <StatCard label="Stok Habis" value={s.out ?? '—'} note="Tombol Pesan nonaktif" tone="pink" valueClass="text-raspberry" />
      </section>

      <div className="flex flex-wrap items-center gap-4">
        <SearchPill key={urlQ} value={urlQ} placeholder="Cari nama produk..." onSearch={(q) => setQuery((cur) => ({ ...cur, q, page: 1 }))} />
        <StatusPills options={pills} value={query.status} onChange={(status) => setQuery((cur) => ({ ...cur, status, page: 1 }))} />
      </div>

      <AdminNotice message={error} />

      <div className="overflow-hidden rounded-3xl border border-[#F3E2E6] bg-[#FFFDFB] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left">
            <thead className="bg-[#FBE7EC] text-[17px] text-brand-green">
              <tr>
                {['Produk', 'Harga', 'Stok', 'Ambang', 'Status', 'Tampil di Katalog', 'Aksi'].map((h, i) => (
                  <th key={h} className={`py-5 font-semibold ${i === 0 ? 'px-8' : 'px-3'}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E2E6]">
              {data.items.map((p) => {
                const hasVariants = p.variants?.length > 0
                return (
                  <tr key={p.id} className={busyId === p.id ? 'opacity-60' : ''}>
                    <td className="px-8 py-4">
                      <div className="flex items-center gap-4">
                        <ProductThumb src={resolveImage(p.image)} />
                        <div>
                          <p className="text-lg font-semibold text-neutral-900">{p.name}</p>
                          <p className="text-[15px] text-neutral-500">
                            {p.categoryLabel ?? p.category}
                            {hasVariants && ` · ${p.variants.length} varian`}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-lg text-neutral-800">
                      {hasVariants && p.priceFrom !== p.price ? `mulai ${formatRupiah(p.priceFrom)}` : formatRupiah(p.price)}
                    </td>
                    <td className="px-3 py-4">
                      {hasVariants ? (
                        <span className="text-lg font-bold text-neutral-900" title="Stok produk bervarian diatur per varian di halaman Ubah">{p.stock}</span>
                      ) : (
                        <Stepper
                          label={p.name}
                          value={p.stock}
                          tone={p.status === 'available' ? 'normal' : p.status}
                          disabled={busyId === p.id}
                          onChange={(delta) => run(p, { stock: Math.max(0, p.stock + delta) })}
                        />
                      )}
                    </td>
                    <td className="px-3 py-4 text-lg text-neutral-500">{p.minStock}</td>
                    <td className="px-3 py-4">
                      <AdminStatusBadge status={STOCK_STATUS[p.status]?.label ?? p.status} size="sm" className="font-semibold" />
                    </td>
                    <td className="px-3 py-4">
                      <Toggle
                        label={`Tampilkan ${p.name} di katalog`}
                        checked={p.active}
                        disabled={busyId === p.id}
                        showText={['Tampil', 'Tersembunyi']}
                        onChange={(active) => run(p, { active })}
                      />
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-lg font-semibold">
                      <button type="button" onClick={() => navigate(`/admin/produk/${encodeURIComponent(p.id)}/ubah`)} className="mr-5 text-spring-green hover:underline">
                        Ubah
                      </button>
                      <button type="button" onClick={() => setToDelete(p)} className="text-raspberry hover:underline">Hapus</button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {loading && data.items.length === 0 && <p className="px-8 py-10 text-center text-neutral-600" role="status">Memuat produk...</p>}
        {!loading && data.items.length === 0 && <p className="px-8 py-10 text-center text-neutral-600">Tidak ada produk yang cocok.</p>}
      </div>

      <p className="text-[15px] leading-6 text-neutral-500">
        Stok di sini sama dengan stok di katalog pelanggan. Stok berkurang saat pesanan dibuat dan kembali bila pesanan Kedaluwarsa atau Ditolak.
      </p>

      <Pager page={query.page} pageSize={PAGE_SIZE} total={data.total} noun="produk" onPage={(page) => setQuery((cur) => ({ ...cur, page }))} />

      <AdminModal
        open={Boolean(toDelete)}
        tone="danger"
        icon={<TrashIcon />}
        title={<span className="italic">Hapus produk ini?</span>}
        description="Produk akan dihapus dari katalog dan tidak bisa dikembalikan. Pesanan yang sudah masuk tidak terpengaruh."
        onClose={() => !busyId && setToDelete(null)}
        labelledBy="delete-product-title"
      >
        {toDelete && (
          <div className="flex items-center gap-4 rounded-2xl border border-[#F6D3DE] bg-[#FDF0F4] px-5 py-4">
            <ProductThumb src={resolveImage(toDelete.image)} size="md" />
            <div>
              <p className="font-display text-xl font-bold text-neutral-900">{toDelete.name}</p>
              <p className="text-[15px] text-neutral-600">
                {toDelete.categoryLabel ?? toDelete.category} · {formatRupiah(toDelete.price)} · Stok {toDelete.stock}
              </p>
            </div>
          </div>
        )}
        <div className="mt-6 grid grid-cols-2 gap-4">
          <button type="button" disabled={Boolean(busyId)} onClick={() => setToDelete(null)} className={adminButton.outline}>Batal</button>
          <button type="button" disabled={Boolean(busyId)} onClick={confirmDelete} className={`${adminButton.primary} bg-[#626B45]`}>
            {busyId ? 'Menghapus...' : 'Ya, Hapus'}
          </button>
        </div>
      </AdminModal>

      <AdminToast toast={toast} onClose={closeToast} />
    </div>
  )
}
