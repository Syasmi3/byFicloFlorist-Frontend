import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AdminCard,
  AdminNotice,
  AdminStatusBadge,
} from '../../components/admin/AdminOrderUI'
import { useAdminOrders } from '../../components/admin/adminOrderStore'
import { formatRupiah } from '../../utils/format'

const orderStatuses = [
  'Semua',
  'Menunggu Pembayaran',
  'Menunggu Verifikasi',
  'Diproses',
  'Dikirim',
  'Selesai',
  'Ditolak',
  'Kedaluwarsa',
]

export default function AdminOrdersPage() {
  const {
    orders,
    loading,
    error,
    total,
    page,
    pageSize,
    counts,
    loadOrders,
  } = useAdminOrders()
  const [activeStatus, setActiveStatus] = useState('Semua')
  const [search, setSearch] = useState('')
  const [requestedPage, setRequestedPage] = useState(1)

  useEffect(() => {
    loadOrders({
      ...(activeStatus !== 'Semua' ? { status: activeStatus } : {}),
      ...(search.trim() ? { q: search.trim() } : {}),
      page: requestedPage,
    })
  }, [activeStatus, loadOrders, requestedPage, search])

  function changeStatus(status) {
    setActiveStatus(status)
    setRequestedPage(1)
  }

  const pageCount = pageSize ? Math.ceil(total / pageSize) : 1

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-green">
            Operasional toko
          </p>
          <h1 className="mt-1 font-display text-3xl italic text-raspberry">
            Pesanan
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Cari dan kelola pesanan pelanggan.
          </p>
        </div>
        <p className="rounded-full bg-sage px-4 py-2 text-xs font-semibold text-brand-green">
          {total} pesanan
        </p>
      </header>

      <AdminNotice message={error} />

      <AdminCard className="p-3 sm:p-5">
        <div
          aria-label="Filter status pesanan"
          className="flex gap-2 overflow-x-auto pb-2"
          role="tablist"
        >
          {orderStatuses.map((status) => {
            const count = status === 'Semua' ? total : Number(counts[status] ?? 0)
            const selected = activeStatus === status

            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => changeStatus(status)}
                className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold transition ${
                  selected
                    ? 'bg-spring-green text-white'
                    : 'bg-ivory text-neutral-700 hover:bg-sage'
                }`}
              >
                {status}
                <span className="ml-1.5 opacity-75">{count}</span>
              </button>
            )
          })}
        </div>

        <label className="mt-3 block max-w-xl">
          <span className="sr-only">Cari nomor pesanan atau pelanggan</span>
          <span className="relative block">
            <svg
              aria-hidden="true"
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.5 4.5" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nomor pesanan atau pelanggan"
              className="h-11 w-full rounded-xl border border-neutral-300 bg-white pl-10 pr-4 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-spring-green focus:ring-2 focus:ring-spring-green/30"
            />
          </span>
        </label>

        <p className="mt-4 text-xs text-neutral-600" aria-live="polite">
          Menampilkan {orders.length} dari {total} pesanan
        </p>
        {loading && (
          <p className="mt-3 text-sm text-neutral-600" role="status">
            Memuat pesanan...
          </p>
        )}

        <div className="mt-2 hidden overflow-hidden rounded-xl border border-moss lg:block">
          <table className="w-full table-fixed text-left text-sm">
            <thead className="bg-ivory text-xs font-semibold text-neutral-600">
              <tr>
                <th className="w-[20%] px-4 py-3">Nomor Pesanan</th>
                <th className="w-[17%] px-3 py-3">Pelanggan</th>
                <th className="w-[22%] px-3 py-3">Produk</th>
                <th className="w-[15%] px-3 py-3">Tanggal</th>
                <th className="w-[14%] px-3 py-3 text-right">Total</th>
                <th className="w-[12%] px-3 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-moss bg-white">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-ivory/70">
                  <td className="break-all px-4 py-3">
                    <Link
                      to={`/admin/pesanan/${order.resourceId || order.id}`}
                      className="font-semibold text-brand-green hover:text-raspberry hover:underline"
                    >
                      {order.id}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-neutral-800">{order.customer}</td>
                  <td className="px-3 py-3 text-neutral-700">{order.product}</td>
                  <td className="px-3 py-3 text-xs text-neutral-600">{order.date}</td>
                  <td className="px-3 py-3 text-right font-semibold text-neutral-900">
                    {formatRupiah(order.totalAmount)}
                  </td>
                  <td className="px-3 py-3">
                    <AdminStatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && orders.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-neutral-600">
              Tidak ada pesanan yang cocok dengan pencarian atau status ini.
            </p>
          )}
        </div>

        <div className="mt-2 space-y-3 lg:hidden">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/admin/pesanan/${order.resourceId || order.id}`}
              className="block rounded-xl border border-moss bg-white p-3 transition hover:border-spring-green focus-visible:outline-2 focus-visible:outline-spring-green sm:p-4"
            >
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="break-all text-sm font-bold text-brand-green">
                    {order.id}
                  </p>
                  <p className="mt-1 truncate text-sm font-medium text-neutral-900">
                    {order.customer}
                  </p>
                </div>
                <AdminStatusBadge status={order.status} />
              </div>
              <div className="mt-3 flex items-end justify-between gap-3 border-t border-moss pt-3">
                <div className="min-w-0">
                  <p className="truncate text-sm text-neutral-700">{order.product}</p>
                  <p className="mt-1 text-xs text-neutral-500">{order.date}</p>
                </div>
                <p className="shrink-0 text-sm font-bold text-neutral-900">
                  {formatRupiah(order.totalAmount)}
                </p>
              </div>
            </Link>
          ))}
          {!loading && orders.length === 0 && (
            <p className="rounded-xl bg-ivory px-4 py-10 text-center text-sm text-neutral-600">
              Tidak ada pesanan yang cocok dengan pencarian atau status ini.
            </p>
          )}
        </div>
        {pageCount > 1 && (
          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setRequestedPage((current) => Math.max(1, current - 1))}
              className="rounded-full border border-spring-green px-4 py-2 text-sm font-semibold text-brand-green disabled:opacity-50"
            >
              Sebelumnya
            </button>
            <span className="text-sm text-neutral-600">
              Halaman {page} dari {pageCount}
            </span>
            <button
              type="button"
              disabled={page >= pageCount || loading}
              onClick={() => setRequestedPage((current) => Math.min(pageCount, current + 1))}
              className="rounded-full border border-spring-green px-4 py-2 text-sm font-semibold text-brand-green disabled:opacity-50"
            >
              Berikutnya
            </button>
          </div>
        )}
      </AdminCard>
    </div>
  )
}
