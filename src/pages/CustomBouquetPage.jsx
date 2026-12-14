import { useEffect, useRef } from 'react'
import { initBouquetGame } from '../components/bouquet/bouquetGame'
import '../components/bouquet/bouquetGame.css'

// Halaman game Create Your Bouquet.
// Game-nya buatan tim DS (bouquet-project), dibungkus ke React tanpa mengubah cara main.
export default function CustomBouquetPage() {
  const rootRef = useRef(null)

  useEffect(() => {
    if (!rootRef.current) return undefined
    return initBouquetGame(rootRef.current)
  }, [])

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
            <p className="hint" style={{ margin: '0 0 6px' }}>Pembungkus</p>
            <div className="grid" id="wp" style={{ gridTemplateColumns: 'repeat(4,1fr)' }} />
          </div>
          <div className="row" id="tot" style={{ justifyContent: 'space-between', fontWeight: 800, color: 'var(--ink)', fontSize: 16 }} />
          <div className="row">
            <button type="button" id="done" className="primary">Serahkan buket</button>
            <button type="button" id="clr">Mulai ulang</button>
            <button type="button" id="nord">Pesanan baru</button>
          </div>
        </aside>
      </main>

      <dialog id="dlg">
        <div className="stars" id="st" />
        <h2 id="rt" style={{ font: 'italic 600 24px Fraunces,serif', margin: '4px 0', color: 'var(--leaf)' }} />
        <p id="rd" className="hint" />
        <div id="bill" className="hint" style={{ textAlign: 'left', margin: '6px 0' }} />
        <img id="ri" alt="Buket hasil rangkaianmu" />
        <p className="hint">Tekan lama atau klik kanan gambar untuk menyimpan.</p>
        <button type="button" className="primary" id="cl">Lanjut merangkai</button>
      </dialog>
    </div>
  )
}
