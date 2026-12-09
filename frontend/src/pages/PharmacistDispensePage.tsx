import { useState } from 'react'
import { ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getApiErrorMessage } from '../services/errors'
import { pharmacySaleApi } from '../services/healthcare'
import { ReceiptDisplay } from '../components/ReceiptDisplay'
import type { PharmacyPrescriptionDetail, PharmacyPrescriptionItem, PharmacySalesCreateResponse } from '../types'

function displayDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatCurrency(value: number) {
  return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })
}

function isExpired(expiryDate: string): boolean {
  const expiry = new Date(expiryDate.length === 10 ? `${expiryDate}T23:59:59` : expiryDate)
  return expiry < new Date()
}

function getDaysUntilExpiry(expiryDate: string): number {
  const expiry = new Date(expiryDate.length === 10 ? `${expiryDate}T23:59:59` : expiryDate)
  const today = new Date()
  const diff = expiry.getTime() - today.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

function isNearExpiry(expiryDate: string): boolean {
  const daysLeft = getDaysUntilExpiry(expiryDate)
  return daysLeft >= 0 && daysLeft <= 30
}

export function PharmacistDispensePage() {
  const [prescriptionId, setPrescriptionId] = useState('')
  const [prescription, setPrescription] = useState<PharmacyPrescriptionDetail | null>(null)
  const [quantities, setQuantities] = useState<Record<number, number>>({})
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CASH' | 'CARD'>('CASH')
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [sale, setSale] = useState<PharmacySalesCreateResponse | null>(null)

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setPrescription(null)
    setQuantities({})
    setSale(null)

    const id = Number(prescriptionId.trim())
    if (!Number.isSafeInteger(id) || id <= 0) {
      setError('Please enter a valid prescription ID.')
      return
    }

    setLoading(true)
    try {
      const { data } = await pharmacySaleApi.prescription(id)
      setPrescription(data)
      // Initialize quantities to remaining quantity
      const initialQties: Record<number, number> = {}
      data.items.forEach((item) => {
        initialQties[item.prescriptionItemId] = Math.min(item.remainingQuantity, item.availableStock)
      })
      setQuantities(initialQties)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Could not load prescription. Check the ID and try again.'))
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = (prescriptionItemId: number, value: string) => {
    const qty = value === '' ? 0 : Math.max(0, Math.min(Number(value) || 0, 9999))
    setQuantities((prev) => ({ ...prev, [prescriptionItemId]: qty }))
  }

  const calculateLineTotal = (item: PharmacyPrescriptionItem): number => {
    const qty = quantities[item.prescriptionItemId] || 0
    return qty * item.unitPrice
  }

  const grandTotal = prescription
    ? prescription.items.reduce((sum, item) => sum + calculateLineTotal(item), 0)
    : 0

  const hasErrors = (): { itemId: number; message: string }[] => {
    const msgs: { itemId: number; message: string }[] = []
    if (!prescription) return msgs

    prescription.items.forEach((item) => {
      const qty = quantities[item.prescriptionItemId] || 0
      if (qty === 0) {
        msgs.push({ itemId: item.prescriptionItemId, message: 'Quantity required' })
      } else if (qty > item.remainingQuantity) {
        msgs.push({ itemId: item.prescriptionItemId, message: `Exceeds remaining (${item.remainingQuantity})` })
      } else if (qty > item.availableStock) {
        msgs.push({ itemId: item.prescriptionItemId, message: `Insufficient stock (${item.availableStock} available)` })
      }
    })
    return msgs
  }

  const handleCheckout = async () => {
    setError('')
    const validationErrors = hasErrors()
    if (validationErrors.length > 0) {
      setError(`Please fix quantity issues: ${validationErrors.map((e) => e.message).join(', ')}`)
      return
    }

    if (!prescription) return

    setSubmitting(true)
    try {
      const items = prescription.items
        .filter((item) => (quantities[item.prescriptionItemId] || 0) > 0)
        .map((item) => ({
          prescriptionItemId: item.prescriptionItemId,
          quantity: quantities[item.prescriptionItemId],
        }))

      const { data } = await pharmacySaleApi.create({
        prescriptionId: prescription.prescriptionId,
        paymentMethod,
        paymentStatus: 'PAID',
        items,
      })
      setSale(data)
      setPrescription(null)
      setQuantities({})
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Sale could not be completed.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (sale) {
    return (
      <div className="page-stack pharmacist-dispense-page">
        <div className="sale-confirmation">
          <CheckCircle size={48} className="success-icon" />
          <h2>Sale confirmed</h2>
          <p className="sale-reference">{sale.saleReference}</p>
          <p className="sale-amount">{formatCurrency(sale.totalAmount)}</p>
          <div className="confirmation-actions">
            <button
              type="button"
              className="button button-primary"
              onClick={() => {
                setSale(null)
                setPrescriptionId('')
              }}
            >
              Dispense another prescription
            </button>
            <Link className="button button-secondary" to="/dashboard/pharmacist/sales">
              View sales history
            </Link>
          </div>
        </div>
        {/* Render receipt without print button on confirmation */}
        {sale && (
          <ReceiptDisplay
            purchase={{
              id: sale.id,
              saleReference: sale.saleReference,
              prescriptionId: sale.prescriptionId,
              patient: { id: 0, name: 'Patient' }, // Note: Response doesn't include full patient info
              pharmacist: { id: sale.pharmacistId, name: 'You' },
              paymentMethod: sale.paymentMethod,
              paymentStatus: sale.paymentStatus,
              totalAmount: sale.totalAmount,
              items: sale.items.map((item) => ({
                medicineName: item.medicineName,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                lineTotal: item.lineTotal,
              })),
              createdAt: sale.createdAt,
            }}
            showActions={false}
          />
        )}
      </div>
    )
  }

  return (
    <div className="page-stack pharmacist-dispense-page">
      <section className="page-intro">
        <span className="eyebrow">PHARMACY WORKSPACE</span>
        <h2>Dispense medicines</h2>
        <p>Lookup prescriptions, verify items, and complete sales with payment.</p>
      </section>

      <section className="content-panel lookup-form">
        <form onSubmit={handleLookup}>
          <div className="form-group">
            <label htmlFor="prescription-id">Prescription ID</label>
            <input
              id="prescription-id"
              type="text"
              inputMode="numeric"
              placeholder="Enter prescription ID"
              value={prescriptionId}
              onChange={(e) => setPrescriptionId(e.target.value)}
              disabled={loading}
            />
          </div>
          <button type="submit" className="button button-primary" disabled={loading}>
            {loading ? 'Looking up…' : 'Lookup prescription'}
          </button>
        </form>
        {error && <p className="inline-error" role="alert">{error}</p>}
      </section>

      {prescription && (
        <section className="content-panel dispense-form">
          <header className="dispense-form-header">
            <div>
              <span className="eyebrow">PRESCRIPTION DETAILS</span>
              <h3>#{prescription.prescriptionId}</h3>
            </div>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => { setPrescription(null); setQuantities({}); setPrescriptionId('') }}
            >
              <ArrowLeft size={16} /> Start over
            </button>
          </header>

          <dl className="dispense-info">
            <div><dt>Patient</dt><dd>{prescription.patient.name}</dd></div>
            <div><dt>Doctor</dt><dd>{prescription.doctor.name}</dd></div>
            <div><dt>Created</dt><dd>{displayDate(prescription.createdAt)}</dd></div>
          </dl>

          <div className="dispense-items-table-wrap">
            <table className="dispense-items-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Prescribed</th>
                  <th>Remaining</th>
                  <th>Available</th>
                  <th>Expiry</th>
                  <th>Unit price</th>
                  <th>Dispense qty</th>
                  <th>Line total</th>
                </tr>
              </thead>
              <tbody>
                {prescription.items.map((item) => {
                  const expired = isExpired(item.expiryDate)
                  const nearExpiry = isNearExpiry(item.expiryDate)
                  const qty = quantities[item.prescriptionItemId] || 0
                  const lineTotal = calculateLineTotal(item)
                  const qtyError = hasErrors().find((e) => e.itemId === item.prescriptionItemId)

                  return (
                    <tr key={item.prescriptionItemId} className={expired ? 'row-expired' : ''}>
                      <td><strong>{item.medicineName}</strong></td>
                      <td>{item.prescribedQuantity}</td>
                      <td>{item.remainingQuantity}</td>
                      <td>{item.availableStock}</td>
                      <td>
                        <div className="expiry-cell">
                          <span>{displayDate(item.expiryDate)}</span>
                          {expired && <AlertCircle size={14} className="icon-expired" aria-label="Expired" />}
                          {nearExpiry && !expired && <AlertCircle size={14} className="icon-near-expiry" aria-label="Expires soon" />}
                        </div>
                      </td>
                      <td>{formatCurrency(item.unitPrice)}</td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          max={Math.min(item.remainingQuantity, item.availableStock)}
                          value={qty}
                          onChange={(e) => updateQuantity(item.prescriptionItemId, e.target.value)}
                          className={qtyError ? 'input-error' : ''}
                          aria-invalid={!!qtyError}
                        />
                        {qtyError && <small className="field-error">{qtyError.message}</small>}
                      </td>
                      <td>{formatCurrency(lineTotal)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <section className="checkout-section">
            <div className="checkout-summary">
              <dl>
                <div><dt>Grand total</dt><dd>{formatCurrency(grandTotal)}</dd></div>
              </dl>
            </div>

            <div className="checkout-payment">
              <div className="form-group">
                <label htmlFor="payment-method">Payment method</label>
                <select
                  id="payment-method"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as 'UPI' | 'CASH' | 'CARD')}
                >
                  <option value="UPI">UPI</option>
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card</option>
                </select>
              </div>
            </div>

            <div className="checkout-actions">
              <button
                type="button"
                className="button button-primary"
                onClick={handleCheckout}
                disabled={submitting}
              >
                {submitting ? 'Processing…' : 'Complete sale'}
              </button>
            </div>
          </section>
        </section>
      )}
    </div>
  )
}
