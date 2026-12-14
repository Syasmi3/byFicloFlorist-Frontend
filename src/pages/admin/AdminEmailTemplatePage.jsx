import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AdminCard, AdminNotice, AdminPageTitle } from '../../components/admin/AdminOrderUI'
import { FormErrorPill } from '../../components/admin/AdminStockUI'
import { adminSettingsService } from '../../services/adminCatalogService'

// Contoh data untuk pratinjau (sama dengan contoh di Figma).
const SAMPLE = {
  nama_pelanggan: 'Maya Sari',
  nomor_pesanan: 'BF202611150131',
  total: 'Rp 420.087',
  alasan: 'Nominal tidak sesuai. Nominal yang masuk Rp 410.000, seharusnya Rp 420.087',
  catatan_kurir: 'Kurir toko · dikirim oleh Budi',
}
// Variabel yang masuk akal per template (alasan hanya untuk penolakan, catatan kurir hanya untuk pengiriman).
const EXTRA = { payment_rejected: ['alasan'], shipped: ['catatan_kurir'] }

const render = (text, vars) => String(text ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m))

export default function AdminEmailTemplatePage() {
  const { key } = useParams()
  const navigate = useNavigate()
  const [template, setTemplate] = useState(null)
  const [allVars, setAllVars] = useState([])
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [saving, setSaving] = useState(false)
  const lastField = useRef('body')
  const refs = { subject: useRef(null), body: useRef(null) }

  useEffect(() => {
    adminSettingsService
      .templates()
      .then((data) => {
        const t = data.items?.find((x) => x.key === key)
        if (!t) return setLoadError('Template tidak ditemukan.')
        setTemplate(t)
        setSubject(t.subject)
        setBody(t.body)
        setAllVars(data.variables ?? [])
      })
      .catch((err) => setLoadError(err.message))
  }, [key])

  const vars = ['nama_pelanggan', 'nomor_pesanan', 'total', ...(EXTRA[key] ?? [])].filter((v) => !allVars.length || allVars.includes(v))

  function insert(variable) {
    const field = lastField.current
    const el = refs[field].current
    const token = `{${variable}}`
    const value = field === 'subject' ? subject : body
    const start = el?.selectionStart ?? value.length
    const end = el?.selectionEnd ?? value.length
    const next = value.slice(0, start) + token + value.slice(end)
    if (field === 'subject') setSubject(next)
    else setBody(next)
    requestAnimationFrame(() => {
      el?.focus()
      el?.setSelectionRange(start + token.length, start + token.length)
    })
  }

  async function save() {
    setError('')
    if (subject.trim().length < 3) return setError('Subjek minimal 3 karakter.')
    if (body.trim().length < 5) return setError('Isi pesan minimal 5 karakter.')
    setSaving(true)
    try {
      await adminSettingsService.updateTemplate(key, { subject: subject.trim(), body: body.trim() })
      navigate('/admin/pengaturan', { state: { toast: { tone: 'success', title: 'Template disimpan', message: `Email "${template.title}" memakai isi baru.` } } })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loadError) {
    return (
      <div className="space-y-4">
        <AdminNotice message={loadError} />
        <Link to="/admin/pengaturan" className="font-semibold text-spring-green">← Pengaturan Toko</Link>
      </div>
    )
  }
  if (!template) return <p className="text-sm text-neutral-600" role="status">Memuat template...</p>

  return (
    <div className="space-y-6 pb-16">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <AdminPageTitle className="sm:text-6xl">Ubah Template Email</AdminPageTitle>
          <p className="mt-2 text-lg text-neutral-700">{template.title} · dikirim otomatis ke pelanggan</p>
        </div>
        <FormErrorPill message={error || undefined} />
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,1fr)]">
        <AdminCard title="Isi Email">
          <label htmlFor="tpl-subject" className="mb-2 block text-base font-semibold text-neutral-600">Subjek</label>
          <input
            id="tpl-subject"
            ref={refs.subject}
            value={subject}
            maxLength={200}
            onFocus={() => { lastField.current = 'subject' }}
            onChange={(e) => setSubject(e.target.value)}
            className="h-16 w-full rounded-full border-2 border-[#F3E2E6] bg-white px-8 text-lg text-neutral-900 outline-none focus:border-spring-green"
          />
          <label htmlFor="tpl-body" className="mb-2 mt-6 block text-base font-semibold text-neutral-600">Isi pesan</label>
          <textarea
            id="tpl-body"
            ref={refs.body}
            value={body}
            maxLength={2000}
            onFocus={() => { lastField.current = 'body' }}
            onChange={(e) => setBody(e.target.value)}
            className="min-h-72 w-full resize-y rounded-3xl border-2 border-[#F3E2E6] bg-white px-8 py-5 text-lg leading-relaxed text-neutral-900 outline-none focus:border-spring-green"
          />
          <p className="mb-3 mt-6 text-base font-semibold text-neutral-600">Variabel yang bisa dipakai</p>
          <div className="flex flex-wrap gap-3">
            {vars.map((v) => (
              <button key={v} type="button" onClick={() => insert(v)} title="Klik untuk menyisipkan" className="rounded-full bg-[#E8EDDA] px-5 py-2 text-lg text-[#5E6B33] hover:brightness-95">
                {`{${v}}`}
              </button>
            ))}
          </div>
        </AdminCard>

        <AdminCard title="Pratinjau">
          <div className="rounded-3xl border border-[#F3E2E6] bg-[#FCF6F3] px-8 py-6">
            <p className="text-[15px] text-neutral-500">Dari: by.ficlo florist</p>
            <p className="mt-3 text-xl font-bold text-neutral-900">{render(subject, SAMPLE)}</p>
            <p className="mt-3 whitespace-pre-line text-lg leading-relaxed text-neutral-800">{render(body, SAMPLE)}</p>
          </div>
          <p className="mt-4 text-[15px] text-neutral-500">Contoh memakai data pesanan Maya Sari.</p>
        </AdminCard>
      </div>

      <div className="flex justify-end gap-4">
        <Link to="/admin/pengaturan" className="inline-flex h-14 w-48 items-center justify-center rounded-full border-2 border-spring-green bg-white text-lg text-neutral-800 hover:bg-sage">Batal</Link>
        <button type="button" disabled={saving} onClick={save} className="h-14 w-60 rounded-full bg-raspberry text-lg text-white hover:brightness-95 disabled:opacity-60">
          {saving ? 'Menyimpan...' : 'Simpan Template'}
        </button>
      </div>
    </div>
  )
}
