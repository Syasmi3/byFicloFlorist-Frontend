import { useEffect, useRef, useState } from 'react'
import defaultAvatar from '../../assets/customer-home/profile-avatar.png'
import { useAuth } from '../../context/AuthContext'
import { AVATAR_MAX_BYTES, AVATAR_TYPES, profileService } from '../../services/profileService'

const inputClass =
  'h-13 w-full rounded-full border-2 border-[#EEDFD8] bg-white px-6 py-3 text-base text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-spring-green disabled:bg-[#F7F4EF] disabled:text-neutral-500'

/**
 * Ubah foto profil dan nama pengguna. Dipakai di /profile (pelanggan) dan /admin/profil (admin).
 * Foto langsung tersimpan saat dipilih; nama (dan nomor HP untuk pelanggan) tersimpan lewat tombol Simpan.
 */
export default function ProfileEditor({ showPhone = false, fallbackAvatar = defaultAvatar }) {
  const { user, updateUser } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState(null) // { tone, text }
  const [saving, setSaving] = useState(false)
  const [photoBusy, setPhotoBusy] = useState(false)
  const fileInput = useRef(null)

  // Ambil data terbaru dari server (mis. foto yang diganti di perangkat lain).
  useEffect(() => {
    profileService
      .me()
      .then((fresh) => fresh && updateUser(fresh))
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    setName(user?.name ?? '')
    setPhone(user?.phone ?? '')
  }, [user?.name, user?.phone])

  async function pickPhoto(file) {
    if (!file) return
    if (!AVATAR_TYPES.includes(file.type)) return setNotice({ tone: 'error', text: 'Foto harus JPG, PNG, atau WEBP.' })
    if (file.size > AVATAR_MAX_BYTES) return setNotice({ tone: 'error', text: 'Ukuran foto maksimal 2 MB.' })
    setPhotoBusy(true)
    setNotice(null)
    try {
      updateUser(await profileService.uploadAvatar(file))
      setNotice({ tone: 'success', text: 'Foto profil diperbarui.' })
    } catch (err) {
      setNotice({ tone: 'error', text: err.message })
    } finally {
      setPhotoBusy(false)
    }
  }

  async function removePhoto() {
    setPhotoBusy(true)
    setNotice(null)
    try {
      updateUser(await profileService.removeAvatar())
      setNotice({ tone: 'success', text: 'Foto profil dihapus.' })
    } catch (err) {
      setNotice({ tone: 'error', text: err.message })
    } finally {
      setPhotoBusy(false)
    }
  }

  async function save(event) {
    event.preventDefault()
    const e = {}
    const trimmed = name.trim()
    if (trimmed.length < 2) e.name = 'Nama minimal 2 karakter.'
    if (trimmed.length > 80) e.name = 'Nama maksimal 80 karakter.'
    if (showPhone && phone.trim() && !/^(\+62|62|0)8\d{7,12}$/.test(phone.trim().replace(/[\s-]/g, ''))) e.phone = 'Nomor HP tidak valid (contoh: 0812xxxxxxx).'
    setErrors(e)
    if (Object.keys(e).length) return
    setSaving(true)
    setNotice(null)
    try {
      const payload = { name: trimmed, ...(showPhone ? { phone: phone.trim().replace(/[\s-]/g, '') } : {}) }
      updateUser(await profileService.update(payload))
      setNotice({ tone: 'success', text: 'Profil berhasil disimpan.' })
    } catch (err) {
      setErrors(err.fields ?? {})
      setNotice({ tone: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-8 md:grid-cols-[220px_minmax(0,1fr)]">
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <img
            src={user?.avatar || fallbackAvatar}
            alt="Foto profil"
            className={`h-40 w-40 rounded-full border-4 border-white object-cover shadow-md ${photoBusy ? 'opacity-50' : ''}`}
          />
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            disabled={photoBusy}
            aria-label="Ganti foto profil"
            className="absolute bottom-1 right-1 flex h-11 w-11 items-center justify-center rounded-full bg-spring-green text-white shadow hover:brightness-95 disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
          </button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(event) => {
            pickPhoto(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        <button type="button" onClick={() => fileInput.current?.click()} disabled={photoBusy} className="mt-4 text-[15px] font-semibold text-spring-green hover:underline">
          {photoBusy ? 'Menyimpan foto...' : 'Ganti foto'}
        </button>
        {user?.avatar && !photoBusy && (
          <button type="button" onClick={removePhoto} className="mt-1 text-sm text-raspberry hover:underline">
            Hapus foto
          </button>
        )}
        <p className="mt-2 text-xs text-neutral-500">JPG, PNG, atau WEBP · maks. 2 MB</p>
      </div>

      <form onSubmit={save} noValidate className="space-y-5">
        {notice && (
          <p
            role={notice.tone === 'error' ? 'alert' : 'status'}
            className={`rounded-2xl px-5 py-3 text-[15px] font-medium ${notice.tone === 'error' ? 'bg-blush text-raspberry' : 'bg-[#E8EDDA] text-[#4A5034]'}`}
          >
            {notice.text}
          </p>
        )}
        <div>
          <label htmlFor="profile-name" className="mb-2 block text-base font-medium text-neutral-900">Nama pengguna</label>
          <input
            id="profile-name"
            value={name}
            maxLength={80}
            onChange={(event) => {
              setName(event.target.value)
              setErrors((x) => ({ ...x, name: undefined }))
            }}
            placeholder="Nama yang tampil di akunmu"
            aria-invalid={Boolean(errors.name)}
            className={`${inputClass} ${errors.name ? 'border-raspberry' : ''}`}
          />
          {errors.name && <p className="mt-1 px-2 text-sm text-raspberry">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="profile-email" className="mb-2 block text-base font-medium text-neutral-900">Email</label>
          <input id="profile-email" value={user?.email ?? ''} disabled className={inputClass} />
          <p className="mt-1 px-2 text-sm text-neutral-500">Email dipakai untuk masuk dan tidak bisa diubah di sini.</p>
        </div>
        {showPhone && (
          <div>
            <label htmlFor="profile-phone" className="mb-2 block text-base font-medium text-neutral-900">Nomor HP</label>
            <input
              id="profile-phone"
              value={phone}
              inputMode="tel"
              onChange={(event) => {
                setPhone(event.target.value)
                setErrors((x) => ({ ...x, phone: undefined }))
              }}
              placeholder="0812xxxxxxx"
              aria-invalid={Boolean(errors.phone)}
              className={`${inputClass} ${errors.phone ? 'border-raspberry' : ''}`}
            />
            {errors.phone && <p className="mt-1 px-2 text-sm text-raspberry">{errors.phone}</p>}
          </div>
        )}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="h-13 rounded-full bg-spring-green px-10 py-3 text-base font-semibold text-white transition hover:brightness-95 disabled:opacity-60"
          >
            {saving ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
        </div>
      </form>
    </div>
  )
}
