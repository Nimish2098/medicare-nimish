import { Printer } from 'lucide-react'
import type { PharmacySaleDetail } from '../types'

function displayDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatCurrency(value: number) {
  return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })
}

function printReceipt() {
  document.body.classList.add('printing-receipt')
  try {
    window.print()
  } finally {
    document.body.classList.remove('printing-receipt')
  }
}

export function ReceiptDisplay({ purchase, showActions = true }: { purchase: PharmacySaleDetail; showActions?: boolean }) {
  return (
    <article className="content-panel purchase-receipt-print-area">
      <header className="purchase-receipt-heading">
        <div>
          <span className="eyebrow">PHARMACY RECEIPT</span>
          <h2>{purchase.saleReference}</h2>
          <p>Prescription #{purchase.prescriptionId} · {displayDate(purchase.createdAt)}</p>
        </div>
        {showActions && (
          <div className="purchase-receipt-actions">
            <button type="button" className="button button-secondary" onClick={printReceipt}>
              <Printer size={16} /> Print receipt
            </button>
          </div>
        )}
      </header>
      <dl className="purchase-receipt-details">
        <div><dt>Patient</dt><dd>{purchase.patient.name}</dd></div>
        <div><dt>Pharmacist</dt><dd>{purchase.pharmacist.name}</dd></div>
        <div><dt>Payment method</dt><dd>{purchase.paymentMethod}</dd></div>
        <div><dt>Payment status</dt><dd>{purchase.paymentStatus}</dd></div>
      </dl>
      <div className="purchase-receipt-table-wrap">
        <table className="purchase-receipt-table">
          <thead>
            <tr><th>Medicine</th><th>Qty</th><th>Unit price</th><th>Line total</th></tr>
          </thead>
          <tbody>
            {purchase.items.map((item, index) => (
              <tr key={`${item.medicineName}-${index}`}>
                <td>{item.medicineName}</td>
                <td>{item.quantity}</td>
                <td>{formatCurrency(item.unitPrice)}</td>
                <td>{formatCurrency(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><th colSpan={3}>Total</th><td>{formatCurrency(purchase.totalAmount)}</td></tr>
          </tfoot>
        </table>
      </div>
    </article>
  )
}
