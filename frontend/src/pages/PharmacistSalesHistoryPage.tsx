import { useEffect, useState } from 'react'
import { Eye, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getApiErrorMessage } from '../services/errors'
import { pharmacySaleApi } from '../services/healthcare'
import { ReceiptDisplay } from '../components/ReceiptDisplay'
import type { PharmacySalesListResponse, PharmacySaleDetail } from '../types'

function displayDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatCurrency(value: number) {
  return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })
}

export function PharmacistSalesHistoryPage() {
  const [sales, setSales] = useState<PharmacySalesListResponse | null>(null)
  const [selectedSale, setSelectedSale] = useState<PharmacySaleDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [saleLoading, setSaleLoading] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(0)
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('')

  const loadSalesPage = async (pageNum: number, filter: string) => {
    setError('')
    setSales(null)
    setLoading(true)
    try {
      const { data } = await pharmacySaleApi.list({
        page: pageNum,
        size: 10,
        paymentStatus: filter || undefined,
      })
      setSales(data)
      setPage(pageNum)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Could not load sales history.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setSelectedSale(null)
    loadSalesPage(0, paymentStatusFilter)
  }, [paymentStatusFilter])

  const viewReceipt = async (saleId: number) => {
    setSaleLoading(true)
    setError('')
    try {
      const { data } = await pharmacySaleApi.get(saleId)
      setSelectedSale(data)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Could not load receipt.'))
    } finally {
      setSaleLoading(false)
    }
  }

  if (selectedSale) {
    return (
      <div className="page-stack pharmacist-sales-history-page">
        <button
          type="button"
          className="button button-secondary"
          onClick={() => setSelectedSale(null)}
          style={{ width: 'fit-content', marginBottom: '20px' }}
        >
          ← Back to sales
        </button>
        <ReceiptDisplay purchase={selectedSale} showActions={true} />
      </div>
    )
  }

  const hasNextPage = sales && page < sales.totalPages - 1
  const hasPrevPage = page > 0

  return (
    <div className="page-stack pharmacist-sales-history-page">
      <section className="page-intro">
        <span className="eyebrow">PHARMACY WORKSPACE</span>
        <h2>Sales history</h2>
        <p>View completed sales and print receipts.</p>
      </section>

      <section className="content-panel sales-filters">
        <div className="filter-group">
          <label htmlFor="payment-status-filter">Filter by payment status</label>
          <select
            id="payment-status-filter"
            value={paymentStatusFilter}
            onChange={(e) => setPaymentStatusFilter(e.target.value)}
          >
            <option value="">All statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
      </section>

      {error && <p className="inline-error" role="alert">{error}</p>}

      {loading ? (
        <section className="content-panel loading-rows" aria-label="Loading sales history">
          <span />
          <span />
          <span />
        </section>
      ) : sales && sales.content.length > 0 ? (
        <>
          <section className="content-panel sales-table-wrap">
            <table className="sales-history-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Patient</th>
                  <th>Pharmacist</th>
                  <th>Amount</th>
                  <th>Payment method</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sales.content.map((sale) => (
                  <tr key={sale.id}>
                    <td><strong>{sale.saleReference}</strong></td>
                    <td>{sale.patientName}</td>
                    <td>{sale.pharmacistName}</td>
                    <td>{formatCurrency(sale.totalAmount)}</td>
                    <td>{sale.paymentMethod}</td>
                    <td>
                      <span className={`status-badge status-${sale.paymentStatus.toLowerCase()}`}>
                        {sale.paymentStatus}
                      </span>
                    </td>
                    <td>{displayDate(sale.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => viewReceipt(sale.id)}
                        disabled={saleLoading}
                      >
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {sales.totalPages > 1 && (
            <section className="content-panel pagination-controls">
              <button
                type="button"
                className="button button-secondary"
                onClick={() => loadSalesPage(page - 1, paymentStatusFilter)}
                disabled={!hasPrevPage || loading}
              >
                <ChevronLeft size={16} /> Previous
              </button>
              <span className="pagination-info">
                Page {page + 1} of {sales.totalPages}
              </span>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => loadSalesPage(page + 1, paymentStatusFilter)}
                disabled={!hasNextPage || loading}
              >
                Next <ChevronRight size={16} />
              </button>
            </section>
          )}
        </>
      ) : (
        <section className="content-panel">
          <p className="text-muted">No sales found.</p>
        </section>
      )}

      <section className="content-panel action-callout">
        <h3>Need to dispense a prescription?</h3>
        <p>Go to the dispensing workspace to lookup prescriptions and complete sales.</p>
        <Link className="button button-primary" to="/dashboard/pharmacist/dispense">
          Dispense medicines
        </Link>
      </section>
    </div>
  )
}
