import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { STORE_CONFIG } from '../config/store'
import { CONTACT } from '../data/contact'
import PaymentTransferPage from './PaymentTransferPage'
import PaymentVerificationPage from './PaymentVerificationPage'
import { getCustomerOrder, uploadPaymentProof } from '../services/orderService'

function errorMessage(error) {
  if (error?.status === 401) {
    return 'Sesi login berakhir. Silakan masuk kembali untuk melihat pembayaran.'
  }
  return error instanceof Error ? error.message : 'Pesanan gagal dimuat.'
}

function isAwaitingVerification(order) {
  return (
    order.paymentStatus === 'pending-verification' ||
    order.status === 'pending-verification'
  ) && order.status !== 'rejected'
}

export default function PaymentPage() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    getCustomerOrder(id)
      .then((result) => {
        if (!active) return
        if (
          !isAwaitingVerification(result) &&
          (!Number.isFinite(result.total) || !Number.isFinite(result.uniqueCode))
        ) {
          setError('Respons pesanan belum menyertakan total dan kode unik pembayaran.')
          return
        }
        setOrder(result)
      })
      .catch((requestError) => {
        if (active) setError(errorMessage(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  const handleProofSubmit = async ({ file, senderName, transferDate }) => {
    if (!order?.resourceId) {
      throw new Error('ID pesanan tidak tersedia untuk mengirim bukti pembayaran.')
    }
    try {
      const updatedOrder = await uploadPaymentProof(order.resourceId, {
        file,
        senderName,
        transferDate,
      })
      setOrder((current) => ({
        ...current,
        ...updatedOrder,
        paymentStatus: 'pending-verification',
        paymentSenderName: senderName,
      }))
    } catch (requestError) {
      if (requestError?.status === 401) {
        throw new Error('Sesi login berakhir. Silakan masuk kembali untuk mengunggah bukti.')
      }
      throw requestError
    }
  }

  if (loading) {
    return <p className="mx-auto max-w-[1280px] px-4 py-8 text-sm text-neutral-600 md:px-12 xl:px-[70px]" role="status">Memuat pembayaran...</p>
  }
  if (error || !order) {
    return (
      <p className="mx-auto max-w-[1280px] rounded-xl border border-raspberry/30 bg-white px-4 py-3 text-sm text-raspberry md:px-12 xl:px-[70px]" role="alert">
        {error || 'Pesanan tidak ditemukan.'}
      </p>
    )
  }

  const bank = order.paymentInstructions ?? {}
  const bankName = bank.bankName || STORE_CONFIG.bank.name

  if (isAwaitingVerification(order)) {
    return <PaymentVerificationPage order={order} bankName={bankName} />
  }

  // rekening tujuan diambil dari Pengaturan admin lewat backend; config lokal hanya cadangan
  const accountNumber = String(bank.accountNumber || STORE_CONFIG.bank.accountNumber).replace(/\s+/g, '').replace(
    /^(\d{3})(\d{3})(\d+)$/,
    '$1 $2 $3'
  )
  const supportUrl = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
    `Halo ${CONTACT.whatsappName}, saya perlu bantuan untuk pesanan ${order.id}.`
  )}`

  return (
    <PaymentTransferPage
      key={order.resourceId}
      orderNumber={order.id}
      total={order.total}
      uniqueCode={order.uniqueCode}
      deadline={order.paymentDeadlineAt}
      bankName={bankName}
      accountNumber={accountNumber}
      accountName={bank.accountName || STORE_CONFIG.bank.accountHolder}
      rejectedReason={
        order.status === 'rejected'
          ? [order.paymentRejectReason, order.paymentRejectNote].filter(Boolean).join(' — ') || 'Bukti sebelumnya ditolak admin'
          : ''
      }
      defaultSenderName={order.customerName}
      whatsappUrl={supportUrl}
      onSubmit={handleProofSubmit}
    />
  )
}
