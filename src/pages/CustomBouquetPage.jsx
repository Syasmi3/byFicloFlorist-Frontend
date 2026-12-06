import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import bouquetImage from '../assets/customer-home/hero-decoration.png'
import { useCart } from '../context/useCart'
import { CUSTOM_BOUQUETS } from '../data/customBouquets'
import { formatRupiah } from '../utils/format'

export default function CustomBouquetPage() {
  const { addItem } = useCart()
  const navigate = useNavigate()
  const [bouquets, setBouquets] = useState(CUSTOM_BOUQUETS)
  const [editingId, setEditingId] = useState('')
  const [draftName, setDraftName] = useState('')
  const [notice, setNotice] = useState('')

  const startEditing = (bouquet) => {
    setEditingId(bouquet.id)
    setDraftName(bouquet.name)
    setNotice('')
  }

  const saveName = (id) => {
    const name = draftName.trim()
    if (!name) {
      setNotice('Nama buket tidak boleh kosong.')
      return
    }
    setBouquets((current) =>
      current.map((bouquet) => bouquet.id === id ? { ...bouquet, name } : bouquet)
    )
    setEditingId('')
    setNotice('Nama desain berhasil diperbarui.')
  }

  const checkout = (bouquet) => {
    const product = {
      id: `custom-${bouquet.id}`,
      name: bouquet.name,
      category: 'hand-bouquet',
      ingredients: `${bouquet.flowerCount} bunga, ${bouquet.fillerCount} filler, ${bouquet.wrapCount} wrap, ${bouquet.ribbonCount} pita`,
      price: bouquet.price,
      image: bouquetImage,
      stock: 10,
    }
    if (addItem(product)) navigate('/checkout')
  }

  return (
    <main className="min-h-[55vh] bg-ivory pb-10">
      <div className="mx-auto max-w-[1188px] px-4 pb-8 pt-5 sm:px-6 sm:pt-7">
        <header className="flex items-end justify-between gap-3">
          <div>
            <nav aria-label="Breadcrumb" className="mb-2 text-[11px] text-[#6b7355] sm:text-xs">
              <Link to="/" className="hover:text-raspberry">Home</Link>
              <span aria-hidden="true" className="px-2">/</span>
              <span aria-current="page">Custom Bouquet</span>
            </nav>
            <h1 className="font-display text-2xl font-bold italic text-[#4b5232] sm:text-3xl">
              Custom Bouquet Tersimpan
            </h1>
          </div>
          <Link to="/catalog" className="shrink-0 text-xs font-medium text-raspberry hover:underline sm:text-sm">
            Lihat katalog <span aria-hidden="true">→</span>
          </Link>
        </header>

        <section aria-label="Daftar desain buket tersimpan" className="mt-4 space-y-3">
          {bouquets.map((bouquet) => (
            <article
              key={bouquet.id}
              className="flex flex-wrap items-center gap-3 rounded-[16px] border border-[#ebe2d8] bg-white p-3 sm:gap-4 sm:p-4"
            >
              <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f9e4ea] sm:h-[76px] sm:w-[76px]">
                <img src={bouquetImage} alt="" className="h-full w-full object-contain p-1" />
              </div>
              <div className="min-w-0 flex-1">
                {editingId === bouquet.id ? (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault()
                      saveName(bouquet.id)
                    }}
                    className="flex flex-wrap gap-2"
                  >
                    <label className="sr-only" htmlFor={`bouquet-name-${bouquet.id}`}>
                      Nama desain buket
                    </label>
                    <input
                      id={`bouquet-name-${bouquet.id}`}
                      value={draftName}
                      onChange={(event) => setDraftName(event.target.value)}
                      maxLength={60}
                      className="min-h-9 min-w-0 flex-1 rounded-lg border border-[#ebe2d8] px-2 text-sm text-[#4b5232] focus:border-spring-green focus:outline-none"
                    />
                    <button type="submit" className="rounded-lg bg-[#4b5232] px-3 text-xs font-semibold text-white">
                      Simpan
                    </button>
                    <button type="button" onClick={() => setEditingId('')} className="rounded-lg border border-[#ebe2d8] px-3 text-xs text-[#4b5232]">
                      Batal
                    </button>
                  </form>
                ) : (
                  <h2 className="truncate text-sm font-semibold text-[#4b5232]">{bouquet.name}</h2>
                )}
                <p className="mt-1 text-[10px] text-[#6b7355] sm:text-xs">
                  {bouquet.flowerCount} bunga · {bouquet.fillerCount} filler · {bouquet.wrapCount} wrap · {bouquet.ribbonCount} pita
                </p>
                <span className="mt-2 inline-flex rounded-full bg-[#f5f7ea] px-3 py-1 text-[10px] text-[#4b5232]">
                  Stok tersedia
                </span>
              </div>
              <div className="ml-auto flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
                <p className="w-full text-right text-sm font-semibold text-raspberry sm:w-auto">
                  {formatRupiah(bouquet.price)}
                </p>
                <button
                  type="button"
                  onClick={() => startEditing(bouquet)}
                  className="min-h-9 rounded-full border border-[#5b6540] px-4 text-xs font-medium text-[#4b5232] hover:bg-[#f5f7ea]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => checkout(bouquet)}
                  className="min-h-9 rounded-full bg-[#b3405b] px-4 text-xs font-semibold text-white hover:brightness-95"
                >
                  Checkout
                </button>
              </div>
            </article>
          ))}
        </section>
        {notice && <p role="status" className="mt-3 text-xs text-[#4b5232]">{notice}</p>}
      </div>
    </main>
  )
}
