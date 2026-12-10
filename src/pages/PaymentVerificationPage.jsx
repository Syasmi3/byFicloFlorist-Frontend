import { Link } from 'react-router-dom'
import { STORE_CONFIG } from '../config/store'
import { formatRupiah } from '../utils/format'
import './PaymentVerification.css'
import './PaymentTransfer.css'

const ORDER_STEPS = [
  'Pesanan Dibuat',
  'Menunggu Verifikasi',
  'Diproses',
  'Dalam Pengiriman',
  'Selesai',
]

function formatCreatedAt(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Waktu pesanan belum tersedia'

  return `${new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(date)} WIB`
}

function formatDeliveryDate(value) {
  if (!value) return 'Menunggu konfirmasi'
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(`${value}T12:00:00+07:00`))
}

export default function PaymentVerificationPage({ order }) {
  const products = order.items.filter((item) => !item.id.startsWith('addon-'))
  const addons = order.items.filter((item) => item.id.startsWith('addon-'))
  const product = products[0] ?? order.items[0]
  const deliveryStatus = order.fulfillment === 'delivery' ? 'Dikirim' : 'Ambil sendiri'
  const address = order.fulfillment === 'delivery'
    ? order.city ?? order.address?.split(', ').filter((part) => !/^\d{5}$/.test(part)).slice(-1)[0]
    : 'Lokasi dikonfirmasi admin'
  const transferMethod = `Transfer ${STORE_CONFIG.bank.name}`

  return (
    <main className="pay verify">
      <ol className="pay-progress" aria-label="Langkah pemesanan">
        <li className="is-done">
          <span className="pay-progress__dot">✓</span>
          Detail Pesanan
        </li>
        <li className="is-done">
          <span className="pay-progress__dot">✓</span>
          Pembayaran
        </li>
        <li className="is-current" aria-current="step">
          <span className="pay-progress__dot">3</span>
          Selesai
        </li>
      </ol>

      <div className="verify-grid">
        <section className="verify-card verify-success">
          <span className="verify-check" aria-hidden="true">✓</span>
          <h1 className="verify-title">Bukti Pembayaran Diterima!</h1>
          <p className="verify-status">
            <span aria-hidden="true">●</span>
            Menunggu Verifikasi Admin
          </p>
          <p className="verify-description">
            Terima kasih, {order.paymentSenderName || order.customerName}. Admin akan mencocokkan
            bukti transfermu dengan mutasi rekening {STORE_CONFIG.bank.name}. Kami akan memberi
            kabar setelah pembayaran terverifikasi.
          </p>

          <ol className="verify-timeline" aria-label="Status pesanan">
            {ORDER_STEPS.map((label, index) => {
              const complete = index === 0
              const active = index === 1
              return (
                <li
                  key={label}
                  className={complete ? 'is-done' : active ? 'is-current' : ''}
                  aria-current={active ? 'step' : undefined}
                >
                  <span>{complete ? '✓' : index + 1}</span>
                  <small>{label}</small>
                </li>
              )
            })}
          </ol>

          <p className="verify-note">
            Struk digital akan tersedia di halaman Pesanan Saya setelah pembayaran diverifikasi.
          </p>
          <div className="verify-actions">
            <Link to="/orders" className="verify-primary">
              Lihat Pesanan Saya
            </Link>
            <Link to="/catalog" className="verify-secondary">
              Kembali ke Katalog
            </Link>
          </div>
        </section>

        <aside className="verify-card verify-summary">
          <div className="verify-order-head">
            <div>
              <span>No. Pesanan</span>
              <strong>{order.id}</strong>
            </div>
            <div className="verify-created">
              <span>{deliveryStatus}</span>
              <strong>{formatCreatedAt(order.createdAt)}</strong>
            </div>
          </div>

          {product && (
            <div className="verify-product">
              {product.image ? (
                <img src={product.image} alt="" />
              ) : (
                <span className="verify-product-placeholder" aria-hidden="true">✿</span>
              )}
              <div>
                <strong>{product.name}</strong>
                <p>
                  {product.size ?? 'Medium'}
                  {product.color ? ` · ${product.color}` : ' · Pink Blush'}
                  {' · '}
                  {product.quantity} item
                </p>
                {addons.map((addon) => (
                  <p key={addon.id}>+ {addon.name}</p>
                ))}
              </div>
            </div>
          )}

          <dl className="verify-details">
            <div>
              <dt>Penerima</dt>
              <dd>{order.customerName}</dd>
            </div>
            <div>
              <dt>Alamat</dt>
              <dd>{address}</dd>
            </div>
            <div>
              <dt>Jadwal kirim</dt>
              <dd>
                {formatDeliveryDate(order.deliveryDate)}
                {order.deliveryTime ? ` · ${order.deliveryTime}` : ''}
              </dd>
            </div>
            <div>
              <dt>Metode bayar</dt>
              <dd>{transferMethod}</dd>
            </div>
          </dl>

          <div className="verify-total">
            <span>Total Dibayar</span>
            <strong>{formatRupiah(order.total)}</strong>
          </div>
        </aside>
      </div>
    </main>
  )
}
