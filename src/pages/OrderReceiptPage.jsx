import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import logo from '../assets/logo.png'
import { getOrderReceiptData } from '../services/orderService'
import { formatRupiah } from '../utils/format'

function formatDate(value) {
  const date = value?.length === 10
    ? new Date(`${value}T12:00:00+07:00`)
    : new Date(value)
  if (Number.isNaN(date.getTime())) return 'Tanggal belum tersedia'

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(date)
}

function ReceiptMessage({ title, message }) {
  return (
    <main className="min-h-[55vh] bg-ivory px-4 py-10 sm:px-6">
      <section className="mx-auto max-w-xl rounded-[20px] border border-[#ede6d6] bg-white p-6 text-center sm:p-9">
        <h1 className="font-display text-2xl font-bold italic text-[#454d31]">{title}</h1>
        <p className="mt-2 text-sm text-neutral-600">{message}</p>
        <Link
          to="/orders"
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-[#b3405b] px-6 font-semibold text-white"
        >
          Kembali ke Pesanan Saya
        </Link>
      </section>
    </main>
  )
}

export default function OrderReceiptPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    getOrderReceiptData(id)
      .then((receipt) => {
        if (active) setOrder(receipt)
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError?.status === 401
              ? 'Sesi login berakhir. Silakan masuk kembali untuk melihat struk.'
              : requestError.message
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return <ReceiptMessage title="Memuat struk" message="Data struk sedang dimuat." />
  }
  if (error || !order) {
    return (
      <ReceiptMessage
        title="Struk tidak dapat dimuat"
        message={error || 'Struk tidak tersedia untuk pesanan ini.'}
      />
    )
  }

  return (
    <main className="min-h-[55vh] bg-[#f5f3ec] px-4 py-8 sm:px-6 sm:py-12">
      <div className="receipt-print mx-auto max-w-2xl rounded-[20px] border border-[#e5dfd0] bg-white p-5 shadow-sm sm:p-9">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#d9d2be] pb-5">
          <div>
            <img src={logo} alt="by.Ficlo Florist" className="h-12 w-auto object-contain" />
            <h1 className="mt-4 font-display text-3xl font-bold italic text-[#454d31]">
              Struk Pembayaran
            </h1>
            <p className="mt-1 text-sm text-neutral-600">Bukti pesanan dan pembayaran</p>
          </div>
          <div className="text-left text-sm sm:text-right">
            <p className="text-neutral-500">Nomor pesanan</p>
            <p className="mt-1 break-all font-bold text-[#454d31]">{order.id}</p>
            <p className="mt-2 text-neutral-600">{formatDate(order.createdAt)}</p>
          </div>
        </header>

        <dl className="grid gap-3 border-b border-dashed border-[#d9d2be] py-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-neutral-500">Nama pelanggan</dt>
            <dd className="mt-1 font-semibold text-[#454d31]">{order.customerName}</dd>
          </div>
          <div>
            <dt className="text-neutral-500">Status pembayaran</dt>
            <dd className="mt-1 font-semibold text-[#5b6540]">Terverifikasi</dd>
          </div>
          {order.phone && (
            <div>
              <dt className="text-neutral-500">Nomor WhatsApp</dt>
              <dd className="mt-1 font-semibold text-[#454d31]">{order.phone}</dd>
            </div>
          )}
          {order.paymentVerifiedAt && (
            <div>
              <dt className="text-neutral-500">Diverifikasi pada</dt>
              <dd className="mt-1 font-semibold text-[#454d31]">
                {formatDate(order.paymentVerifiedAt)}
              </dd>
            </div>
          )}
        </dl>

        <section className="py-5">
          <h2 className="font-display text-xl font-bold italic text-[#454d31]">Rincian pesanan</h2>
          <ul className="mt-3 divide-y divide-[#ede6d6]">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4 py-3 text-sm">
                <span className="min-w-0 text-neutral-700">
                  {item.name} <span className="text-neutral-500">× {item.quantity}</span>
                </span>
                <span className="shrink-0 font-medium text-[#454d31]">
                  {formatRupiah(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <dl className="space-y-2 border-t border-dashed border-[#d9d2be] pt-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-neutral-600">Subtotal produk</dt>
            <dd className="font-medium text-[#454d31]">{formatRupiah(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-neutral-600">Ongkir</dt>
            <dd className="font-medium text-[#454d31]">{formatRupiah(order.shippingFee)}</dd>
          </div>
          {order.arrangementFee > 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-neutral-600">Jasa rangkai</dt>
              <dd className="font-medium text-[#454d31]">{formatRupiah(order.arrangementFee)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-neutral-600">Kode unik</dt>
            <dd className="font-medium text-[#454d31]">{formatRupiah(order.uniqueCode)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[#ede6d6] pt-3 text-base font-bold text-[#b3405b]">
            <dt>Total dibayar</dt>
            <dd>{formatRupiah(order.total)}</dd>
          </div>
        </dl>

        <p className="mt-6 border-t border-dashed border-[#d9d2be] pt-4 text-center text-xs text-neutral-500">
          Terima kasih telah berbelanja di by.Ficlo Florist.
        </p>
      </div>

      <div className="print-hidden mx-auto mt-5 flex max-w-2xl flex-wrap justify-between gap-3">
        <Link to="/orders" className="inline-flex min-h-10 items-center text-sm font-semibold text-[#5b6540] hover:underline">
          ← Kembali ke Pesanan Saya
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#b3405b] px-6 font-semibold text-white hover:brightness-95"
        >
          Cetak / Simpan PDF
        </button>
      </div>
    </main>
  )
}
