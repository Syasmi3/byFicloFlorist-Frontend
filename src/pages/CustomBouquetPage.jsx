import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { initBouquetGame } from '../components/bouquet/bouquetGame'
import '../components/bouquet/bouquetGame.css'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/useCart'
import api, { toApiError } from '../services/api'

const PENDING_KEY = 'ficlo_pending_design'

// Simpan desain ke backend (POST /game/designs) lalu masukkan ke keranjang sebagai satu baris "Buket Custom".
async function saveDesign(design) {
  try {
    const { data } = await api.post('/game/designs', {
      name: design.name,
      items: design.items,
      layout: design.layout,
      thumbnail: design.thumbnail,
    })
    return data.data
  } catch (error) {
    throw toApiError(error)
  }
}

// Halaman game Create Your Bouquet.
// Game-nya buatan tim DS (bouquet-project), dibungkus ke React tanpa mengubah cara main.
export default function CustomBouquetPage() {
  const rootRef = useRef(null)
  const navigate = useNavigate()
  const { isAuthenticated, isCustomer, user } = useAuth()
  const { cartItems, addItem, removeItem } = useCart()
  const orderRef = useRef(null)

  // fungsi pesan selalu memakai state terbaru tanpa memulai ulang game
  orderRef.current = async (design) => {
    if (!isAuthenticated) {
      try { sessionStorage.setItem(PENDING_KEY, JSON.stringify(design)) } catch { /* abaikan */ }
      navigate('/signin', { state: { from: '/custom-bouquet' } })
      return
    }
    if (!isCustomer || user?.role === 'admin') throw new Error('Masuk dengan akun pelanggan untuk memesan buket.')
    const saved = await saveDesign(design)
    // satu pesanan hanya bisa berisi satu buket custom: ganti buket custom lama di keranjang
    cartItems.filter(({ product }) => product.designId).forEach(({ product }) => removeItem(product.id))
    addItem({
      id: `design:${saved.id}`,
      designId: saved.id,
      name: 'Buket Custom',
      category: 'custom',
      size: saved.summary || 'Rangkaian sendiri',
      price: saved.total ?? design.total,
      stock: 1,
      image: saved.thumbnail || design.thumbnail,
    }, 1)
    navigate('/cart')
  }

  useEffect(() => {
    if (!rootRef.current) return undefined
    return initBouquetGame(rootRef.current, { onOrder: (design) => orderRef.current(design) })
  }, [])

  // setelah login: lanjutkan buket yang tadi mau dipesan
  useEffect(() => {
    if (!isCustomer) return
    let pending = null
    try { pending = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null') } catch { /* abaikan */ }
    if (!pending) return
    sessionStorage.removeItem(PENDING_KEY)
    orderRef.current(pending).catch(() => {})
  }, [isCustomer])

  return (
    <div className="cyb" ref={rootRef}>
      <header>
        <h1>Create Your Bouquet</h1>
        <p>Pilih bunga, atur sesukamu, lalu serahkan buketnya.</p>
      </header>

      <main className="app">
        <section className="left">
          <div id="wrap">
            <div id="sc" />
          </div>
          <div className="tools" id="tools">
            <button type="button" data-a="rl" aria-label="Putar kiri">↺</button>
            <button type="button" data-a="rr" aria-label="Putar kanan">↻</button>
            <button type="button" data-a="sm" aria-label="Kecilkan">−</button>
            <button type="button" data-a="bg" aria-label="Besarkan">+</button>
            <button type="button" data-a="fl">Balik</button>
            <button type="button" data-a="fr">Ke depan</button>
            <button type="button" data-a="del">Hapus</button>
          </div>
          <p className="hint">Ketuk bunga untuk memilih, seret untuk memindah.</p>
        </section>

        <aside className="panel">
          <div className="order" id="order" />
          <div className="tabs" role="tablist" id="tabs" />
          <div className="grid" id="grid" />
          <div id="msg" hidden>
            <label htmlFor="mt" className="hint">Tulis pesan di kartu</label>
            <textarea id="mt" rows={2} maxLength={60} />
          </div>
          <div>
            <p className="hint wrapper-label">Pembungkus</p>
            <div className="grid" id="wp" />
          </div>
          <div className="row" id="tot" />
          <div className="row">
            <button type="button" id="done" className="primary">Serahkan buket</button>
            <button type="button" id="clr">Mulai ulang</button>
            <button type="button" id="nord">Pesanan baru</button>
          </div>
        </aside>
      </main>

      <dialog id="dlg">
        <div className="stars" id="st" />
        <h2 id="rt" />
        <p id="rd" className="hint" />
        <div id="bill" className="hint" />
        <img id="ri" alt="Buket hasil rangkaianmu" />
        <p className="hint">Tekan lama atau klik kanan gambar untuk menyimpan.</p>
        <button type="button" className="primary" id="ord" hidden>Pesan buket ini</button>
        <p id="ordmsg" className="hint" role="status" />
        <button type="button" id="cl">Lanjut merangkai</button>
      </dialog>
    </div>
  )
}
