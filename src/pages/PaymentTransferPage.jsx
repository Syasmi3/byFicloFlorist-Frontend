import { useEffect, useMemo, useRef, useState } from 'react'
import './PaymentTransfer.css'

const MAX_SIZE = 4 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf']

const STEPS = [
  'Buka m-Banking, internet banking, atau ATM {bank}, lalu pilih Transfer ke rekening {bank}.',
  'Masukkan nomor rekening dan nominal persis {amount}.',
  'Selesaikan transfer dan simpan bukti transfer (screenshot atau foto struk).',
  'Unggah bukti pembayaran di form sebelah kanan, lalu tekan Kirim.',
]

const rupiah = (n) => 'Rp ' + new Intl.NumberFormat('id-ID').format(n)
const pad = (n) => String(n).padStart(2, '0')

function formatSize(bytes) {
  const mb = bytes / 1048576
  return mb >= 1
    ? mb.toFixed(1).replace('.', ',') + ' MB'
    : Math.max(1, Math.round(bytes / 1024)) + ' KB'
}

function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`
}

function currentJakartaDate() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return `${values.year}-${values.month}-${values.day}`
}

function formatDeadline(date) {
  const time = new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Jakarta',
  })
    .format(date)
    .replace('.', ':')
  const day = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(date)
  return { time, day }
}

export default function PaymentTransferPage({
  orderNumber,
  total,
  deadline,
  bankName,
  accountNumber,
  accountName,
  uniqueCode: uniqueCodeValue,
  defaultSenderName = '',
  whatsappUrl,
  onSubmit,
  rejectedReason = '',
}) {
  const [deadlineAt] = useState(() =>
    deadline ? Date.parse(deadline) : null,
  )
  const [now, setNow] = useState(() => Date.now())
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [senderName, setSenderName] = useState(defaultSenderName)
  const [transferDate, setTransferDate] = useState(currentJakartaDate)
  const [copied, setCopied] = useState('')
  const [copyError, setCopyError] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [submitNotice, setSubmitNotice] = useState('')
  const [submitError, setSubmitError] = useState('')
  const inputRef = useRef(null)

  const filePreviewUrl = useMemo(
    () => (file && file.type.startsWith('image/') ? URL.createObjectURL(file) : ''),
    [file]
  )

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!filePreviewUrl) return undefined
    return () => URL.revokeObjectURL(filePreviewUrl)
  }, [filePreviewUrl])

  const hasDeadline = Number.isFinite(deadlineAt)
  const remaining = hasDeadline ? deadlineAt - now : null
  const expired = remaining !== null && remaining <= 0
  const { time, day } = hasDeadline
    ? formatDeadline(new Date(deadlineAt))
    : { time: '—', day: 'Batas pembayaran belum tersedia' }
  const hasUniqueCode = Number.isFinite(Number(uniqueCodeValue)) && Number(uniqueCodeValue) > 0
  const uniqueCode = hasUniqueCode ? String(uniqueCodeValue).padStart(3, '0') : ''
  const amountText = rupiah(total)
  const amountMain = hasUniqueCode ? amountText.slice(0, -3) : amountText
  const canSubmit = Boolean(file) && senderName.trim() && transferDate && !expired && !sending && !sent

  const copy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
      setCopyError('')
      setTimeout(() => setCopied(''), 2000)
    } catch (error) {
      console.error('Informasi pembayaran gagal disalin.', error)
      setCopyError('Gagal menyalin. Silakan salin informasi pembayaran secara manual.')
    }
  }

  const pickFile = (candidate) => {
    if (!candidate) return
    if (!ALLOWED_TYPES.includes(candidate.type)) {
      setFile(null)
      setFileError('Format file harus JPG, PNG, atau PDF.')
      if (inputRef.current) inputRef.current.value = ''
      return
    }
    if (candidate.size > MAX_SIZE) {
      setFile(null)
      setFileError('Ukuran file maksimal 4 MB.')
      if (inputRef.current) inputRef.current.value = ''
      return
    }
    setFileError('')
    setFile(candidate)
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    pickFile(event.dataTransfer.files?.[0])
  }

  const removeFile = () => {
    setFile(null)
    setFileError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!canSubmit) return
    setSending(true)
    setSubmitError('')
    setSubmitNotice('')
    try {
      const submitted = await onSubmit?.({
        orderNumber,
        file,
        senderName: senderName.trim(),
        transferDate,
      })
      if (submitted === false) {
        setSubmitNotice('WhatsApp terbuka. Lampirkan file bukti di chat sebelum mengirim.')
        return
      }
      setSent(true)
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Bukti pembayaran belum terkirim. Periksa koneksi, lalu coba lagi.'
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="pay">
      <ol className="pay-progress" aria-label="Langkah pemesanan">
        <li className="is-done">
          <span className="pay-progress__dot">✓</span>
          Detail Pesanan
        </li>
        <li className="is-current" aria-current="step">
          <span className="pay-progress__dot">2</span>
          Pembayaran
        </li>
        <li>
          <span className="pay-progress__dot">3</span>
          Selesai
        </li>
      </ol>

      <header className="pay-head">
        <div>
          <h1 className="pay-title">Pembayaran via Transfer {bankName}</h1>
          <p className="pay-subtitle">Transfer sesuai nominal, lalu unggah bukti pembayaranmu.</p>
          {rejectedReason && (
            <p className="pay-rejected" role="alert">
              <strong>Bukti pembayaran ditolak:</strong> {rejectedReason.replace(/\.\s*$/, "")}. Silakan unggah ulang bukti yang benar.
            </p>
          )}
        </div>
        <div className={`pay-timer${expired ? ' is-expired' : ''}`}>
          <div>
            <span className="pay-timer__label">Batas waktu bayar</span>
            <strong className="pay-timer__clock" aria-live="off">
              {expired
                ? 'Waktu habis'
                : remaining === null
                  ? '—'
                  : formatCountdown(remaining)}
            </strong>
          </div>
          <div className="pay-timer__until">
            <span>{hasDeadline ? `Sebelum ${time} WIB` : time}</span>
            <span>{day}</span>
          </div>
        </div>
      </header>

      <div className="pay-grid">
        <div className="pay-col">
          <section className="pay-card">
            <div className="pay-bank">
              <span className="pay-bank__logo">{bankName}</span>
              <div>
                <h2 className="pay-h2">Transfer Bank {bankName}</h2>
                <p className="pay-muted">Transfer manual ke rekening florist</p>
              </div>
            </div>

            <div className="pay-box">
              <div>
                <span className="pay-box__label">Nomor Rekening</span>
                <strong className="pay-account">{accountNumber}</strong>
              </div>
              <button
                type="button"
                className="pay-btn pay-btn--olive"
                onClick={() => copy(accountNumber.replace(/\s/g, ''), 'account')}
              >
                {copied === 'account' ? 'Tersalin' : 'Salin'}
              </button>
            </div>

            <div className="pay-box">
              <div>
                <span className="pay-box__label">Atas Nama</span>
                <strong className="pay-holder">{accountName}</strong>
              </div>
            </div>

            <div className="pay-box pay-box--amount">
              <div>
                <span className="pay-box__label">Total yang harus ditransfer</span>
                <strong className="pay-amount">
                  {amountMain}
                  {hasUniqueCode && <mark>{uniqueCode}</mark>}
                </strong>
              </div>
              <button
                type="button"
                className="pay-btn pay-btn--rose-outline"
                onClick={() => copy(String(total), 'amount')}
              >
                {copied === 'amount' ? 'Tersalin' : 'Salin Nominal'}
              </button>
            </div>

            {hasUniqueCode && (
              <p className="pay-notice">
                Transfer tepat sesuai nominal sampai 3 digit terakhir (kode unik {uniqueCode}) agar
                pembayaran cepat diverifikasi.
              </p>
            )}
          </section>

          <section className="pay-card">
            <h2 className="pay-h2">Cara Pembayaran</h2>
            <ol className="pay-steps">
              {STEPS.map((step) => (
                <li key={step}>
                  {step
                    .replaceAll('{bank}', bankName)
                    .replace('{amount}', amountText)}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <form className="pay-card pay-upload" onSubmit={handleSubmit} noValidate>
          <div className="pay-order">
            <div>
              <span className="pay-box__label">No. Pesanan</span>
              <strong>{orderNumber}</strong>
            </div>
            <span className={`pay-pill${sent ? ' is-ok' : ''}`}>
              {sent ? 'Bukti Terkirim' : 'Menunggu Pembayaran'}
            </span>
          </div>

          <h2 className="pay-h2">Unggah Bukti Transfer</h2>

          <div
            className={`pay-drop${dragging ? ' is-dragging' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <span className="pay-drop__icon" aria-hidden="true">
              ↑
            </span>
            <strong>Tarik &amp; lepas foto bukti transfer di sini</strong>
            <span className="pay-muted">JPG, PNG, atau PDF · maksimal 4 MB</span>
            <button type="button" className="pay-btn pay-btn--olive" onClick={() => inputRef.current?.click()}>
              Pilih File
            </button>
            <input
              ref={inputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
              hidden
              onChange={(e) => pickFile(e.target.files?.[0])}
            />
          </div>

          {fileError && (
            <p className="pay-error" role="alert">
              {fileError}
            </p>
          )}

          {file && (
            <div className="pay-file">
              {filePreviewUrl ? (
                <img src={filePreviewUrl} alt="" className="pay-file__thumb" />
              ) : (
                <span className={`pay-file__thumb ${file.type === 'application/pdf' ? 'pay-file__thumb--pdf' : ''}`}>
                  {file.type === 'application/pdf' ? 'PDF' : '✓'}
                </span>
              )}
              <div className="pay-file__info">
                <strong>{file.name}</strong>
                <span className="pay-muted">{formatSize(file.size)} · siap dikirim</span>
              </div>
              <button type="button" className="pay-file__remove" onClick={removeFile} aria-label="Hapus file">
                ✕
              </button>
            </div>
          )}

          <div className="pay-fields">
            <label>
              <span>Nama Pengirim</span>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Nama di rekening pengirim"
                autoComplete="name"
              />
            </label>
            <label>
              <span>Tanggal Transfer</span>
              <input type="date" value={transferDate} onChange={(e) => setTransferDate(e.target.value)} />
            </label>
          </div>

          {submitError && (
            <p className="pay-error" role="alert">
              {submitError}
            </p>
          )}
          {copyError && (
            <p className="pay-error" role="alert">
              {copyError}
            </p>
          )}
          {submitNotice && (
            <p className="pay-success" role="status">
              {submitNotice}
            </p>
          )}
          {sent && (
            <p className="pay-success" role="status">
              Bukti pembayaran terkirim. Kami akan memverifikasinya secepatnya.
            </p>
          )}

          <button type="submit" className="pay-submit" disabled={!canSubmit}>
            {sending ? 'Mengirim…' : expired ? 'Waktu pembayaran habis' : 'Kirim Bukti Pembayaran'}
          </button>

          <p className="pay-help">
            Butuh bantuan? <a href={whatsappUrl}>Hubungi admin via WhatsApp</a>
          </p>
        </form>
      </div>
    </main>
  )
}
