import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../services/errors'
import { pharmacySaleApi } from '../services/healthcare'
import { ReceiptDisplay } from '../components/ReceiptDisplay'
import type { PharmacySaleDetail } from '../types'

export function PatientPharmacyPurchasePage() {
  const { saleId: saleIdParam } = useParams()
  const saleId = Number(saleIdParam)
  const [purchase, setPurchase] = useState<PharmacySaleDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setPurchase(null)
    if (!Number.isSafeInteger(saleId) || saleId <= 0) {
      setError('This purchase reference is invalid.')
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    setError('')
    pharmacySaleApi.get(saleId)
      .then(({ data }) => { if (active) setPurchase(data) })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError, 'Purchase details could not be loaded.'))
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [saleId])

  return (
    <div className="page-stack patient-purchase-page">
      <Link className="button button-secondary purchase-back-link" to="/dashboard/patient">
        <ArrowLeft size={16} /> Back to patient dashboard
      </Link>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {loading ? (
        <section className="content-panel loading-rows" aria-label="Loading purchase receipt"><span /></section>
      ) : purchase ? (
        <ReceiptDisplay purchase={purchase} showActions={true} />
      ) : null}
    </div>
  )
}
