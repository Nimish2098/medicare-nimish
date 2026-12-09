import { useEffect, useState } from 'react'
import { Eye, ChevronLeft, ChevronRight } from 'lucide-react'
import { getApiErrorMessage } from '../services/errors'
import { pharmacySaleApi, patientApi } from '../services/healthcare'
import { ReceiptDisplay } from '../components/ReceiptDisplay'
import type { PharmacySalesListResponse, PharmacySaleDetail, Doctor } from '../types'

function displayDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatCurrency(value: number) {
  return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })
}

export function AdminPharmacySalesPage() {
  const [sales, setSales] = useState<PharmacySalesListResponse | null>(null)
  const [selectedSale, setSelectedSale] = useState<PharmacySaleDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [saleLoading, setSaleLoading] = useState(false)
  const [error, setError] = useState('')
  const [page, setPage] = useState(0)
  
  // Filter states
  const [pharmacists, setPharmacists] = useState<Doctor[]>([])
  const [pharmacistsLoading, setPharmacistsLoading] = useState(false)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [pharmacistId, setPharmacistId] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('')

  // Load pharmacists for filter dropdown
  useEffect(() => {
    const loadPharmacists = async () => {
      setPharmacistsLoading(true)
      try {
        const { data } = await patientApi.searchDoctors({ page: 0, size: 100 })
        setPharmacists(data.content)
      } catch (err: unknown) {
        console.error('Could not load pharmacists:', err)
      } finally {
        setPharmacistsLoading(false)
      }
    }
    loadPharmacists()
  }, [])

  // Load sales page with filters
  const loadSalesPage = async (pageNum: number, filters: {
    startDate?: string
    endDate?: string
    pharmacistId?: string
    paymentStatus?: string
  }) => {
    setError('')
    setSales(null)
    setLoading(true)
    try {
      const params: Record<string, string | number> = {
        page: pageNum,
        size: 10,
      }
      
      if (filters.paymentStatus) {
        params.paymentStatus = filters.paymentStatus
      }
      if (filters.startDate) {
        params.startDate = filters.startDate
      }
      if (filters.endDate) {
        params.endDate = filters.endDate
      }
      if (filters.pharmacistId) {
        params.pharmacistId = filters.pharmacistId
      }

      const { data } = await pharmacySaleApi.list(params)
      setSales(data)
      setPage(pageNum)
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Could not load sales data.'))
    } finally {
      setLoading(false)
    }
  }

  // Initial load
  useEffect(() => {
    setSelectedSale(null)
    loadSalesPage(0, {
      startDate,
      endDate,
      pharmacistId,
      paymentStatus,
    })
  }, [startDate, endDate, pharmacistId, paymentStatus])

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

  // Calculate KPI metrics from filtered sales
  const calculateMetrics = () => {
    if (!sales || sales.content.length === 0) {
      return { totalTransactions: 0, paidCount: 0, totalRevenue: 0 }
    }
    
    const totalTransactions = sales.totalElements
    const paidCount = sales.content.filter(s => s.paymentStatus === 'PAID').length
    const totalRevenue = sales.content.reduce((sum, s) => sum + s.totalAmount, 0)
    
    return { totalTransactions, paidCount, totalRevenue }
  }

  const metrics = calculateMetrics()

  if (selectedSale) {
    return (
      <div className="page-stack admin-pharmacy-sales-page">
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
    <div className="page-stack admin-pharmacy-sales-page">
      <section className="page-intro">
        <span className="eyebrow">ADMIN WORKSPACE</span>
        <h2>Pharmacy Sales Overview</h2>
        <p>Monitor all pharmacy transactions and payment statuses.</p>
      </section>

      {/* KPI Cards */}
      <section className="kpi-cards-container">
        <article className="kpi-card">
          <div className="kpi-card-content">
            <span className="kpi-label">Total Transactions</span>
            <span className="kpi-value">{metrics.totalTransactions}</span>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card-content">
            <span className="kpi-label">Paid</span>
            <span className="kpi-value">{metrics.paidCount}</span>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card-content">
            <span className="kpi-label">Total Revenue</span>
            <span className="kpi-value">{formatCurrency(metrics.totalRevenue)}</span>
          </div>
        </article>
      </section>

      {/* Filters */}
      <section className="content-panel sales-filters">
        <div className="filter-group">
          <label htmlFor="start-date-filter">From date</label>
          <input
            id="start-date-filter"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label htmlFor="end-date-filter">To date</label>
          <input
            id="end-date-filter"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label htmlFor="pharmacist-filter">Filter by pharmacist</label>
          <select
            id="pharmacist-filter"
            value={pharmacistId}
            onChange={(e) => setPharmacistId(e.target.value)}
            disabled={pharmacistsLoading}
          >
            <option value="">All pharmacists</option>
            {pharmacists.map((pharmacist) => (
              <option key={pharmacist.id} value={pharmacist.id}>
                {pharmacist.name}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label htmlFor="payment-status-filter">Filter by payment status</label>
          <select
            id="payment-status-filter"
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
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
        <section className="content-panel loading-rows" aria-label="Loading sales data">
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
                onClick={() => loadSalesPage(page - 1, {
                  startDate,
                  endDate,
                  pharmacistId,
                  paymentStatus,
                })}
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
                onClick={() => loadSalesPage(page + 1, {
                  startDate,
                  endDate,
                  pharmacistId,
                  paymentStatus,
                })}
                disabled={!hasNextPage || loading}
              >
                Next <ChevronRight size={16} />
              </button>
            </section>
          )}
        </>
      ) : (
        <section className="content-panel">
          <p className="text-muted">No sales found matching the selected filters.</p>
        </section>
      )}
    </div>
  )
}
