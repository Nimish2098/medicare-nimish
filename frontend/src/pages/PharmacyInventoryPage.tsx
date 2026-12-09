import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AlertTriangle, Edit3, Eye, Package, Plus, RotateCcw, Search, Trash2 } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { getApiErrorMessage } from '../services/errors'
import { medicineApi } from '../services/healthcare'
import type {
  LowStockMedicine,
  Medicine,
  MedicineRequest,
  MedicineStockStatus,
} from '../types'

type StockFilter = 'ALL' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'EXPIRED'

type MedicineFormValues = {
  name: string
  category: string
  description: string
  price: string
  stock: string
  expiryDate: string
}

const emptyFormValues: MedicineFormValues = {
  name: '',
  category: '',
  description: '',
  price: '',
  stock: '',
  expiryDate: '',
}

const commonCategories = [
  'Analgesic',
  'Antibiotic',
  'Antihistamine',
  'Antacid',
  'Antipyretic',
  'Cardiovascular',
  'Diabetes',
  'Respiratory',
  'Vitamin & Supplement',
]

function todayIsoDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function resolveStockStatus(stock: number, stockStatus?: MedicineStockStatus): MedicineStockStatus {
  if (stockStatus) return stockStatus
  if (stock <= 0) return 'OUT_OF_STOCK'
  if (stock < 10) return 'LOW_STOCK'
  return 'IN_STOCK'
}

function isMedicineExpired(medicine: Pick<Medicine, 'expiryDate' | 'expired'>): boolean {
  if (typeof medicine.expired === 'boolean') return medicine.expired
  if (!medicine.expiryDate) return false
  return medicine.expiryDate < todayIsoDate()
}

function formatPrice(price: number) {
  return `₹${Number(price).toFixed(2)}`
}

function formatExpiryDate(date: string) {
  if (!date) return '—'
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function stockBadgeClass(status: MedicineStockStatus) {
  if (status === 'IN_STOCK') return 'status-completed'
  if (status === 'LOW_STOCK') return 'status-booked'
  return 'status-cancelled'
}

function stockStatusLabel(status: MedicineStockStatus) {
  if (status === 'IN_STOCK') return 'IN STOCK'
  if (status === 'LOW_STOCK') return 'LOW STOCK'
  return 'OUT OF STOCK'
}

function formValuesFromMedicine(medicine: Medicine): MedicineFormValues {
  return {
    name: medicine.name ?? '',
    category: medicine.category ?? '',
    description: medicine.description ?? '',
    price: String(medicine.price ?? ''),
    stock: String(medicine.stock ?? ''),
    expiryDate: medicine.expiryDate ?? '',
  }
}

function validateMedicineForm(values: MedicineFormValues): { payload?: MedicineRequest; error?: string } {
  const name = values.name.trim()
  const category = values.category.trim()
  const description = values.description.trim()
  const price = Number(values.price)
  const stock = Number(values.stock)

  if (!name) return { error: 'Medicine name is required.' }
  if (!category) return { error: 'Category is required.' }
  if (!Number.isFinite(price) || price < 0) return { error: 'Price must be a non-negative amount.' }
  if (!Number.isInteger(stock) || stock < 0) return { error: 'Stock must be a non-negative whole number.' }
  if (!values.expiryDate) return { error: 'Expiry date is required.' }

  return {
    payload: {
      name,
      category,
      description,
      price: Number(price.toFixed(2)),
      stock,
      expiryDate: values.expiryDate,
    },
  }
}

export function PharmacyInventoryPage() {
  const { user } = useAuth()
  const canManage = user?.role === 'PHARMACIST' || user?.role === 'ADMIN'

  const [queryInput, setQueryInput] = useState('')
  const [categoryInput, setCategoryInput] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')
  const [appliedCategory, setAppliedCategory] = useState('')
  const [statusFilter, setStatusFilter] = useState<StockFilter>('ALL')
  const [page, setPage] = useState(0)
  const pageSize = 10

  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [totalElements, setTotalElements] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [lowStockItems, setLowStockItems] = useState<LowStockMedicine[]>([])

  const [loading, setLoading] = useState(true)
  const [lowStockLoading, setLowStockLoading] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formValues, setFormValues] = useState<MedicineFormValues>(emptyFormValues)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [loadingFormRecord, setLoadingFormRecord] = useState<number | null>(null)

  const [pendingDelete, setPendingDelete] = useState<Medicine | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null)
  const [loadingDetailId, setLoadingDetailId] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')

    medicineApi.list({
      query: appliedQuery || undefined,
      category: appliedCategory || undefined,
      page,
      size: pageSize,
    })
      .then(({ data }) => {
        if (!active) return
        setMedicines(data.content)
        setTotalElements(data.totalElements)
        setTotalPages(data.totalPages)
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getApiErrorMessage(requestError, 'Medicines could not be loaded.'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [appliedQuery, appliedCategory, page, refreshKey])

  useEffect(() => {
    if (!canManage) return
    let active = true
    setLowStockLoading(true)
    medicineApi.lowStock()
      .then(({ data }) => {
        if (active) setLowStockItems(data)
      })
      .catch(() => {
        if (active) setLowStockItems([])
      })
      .finally(() => {
        if (active) setLowStockLoading(false)
      })
    return () => { active = false }
  }, [canManage, refreshKey])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (pendingDelete && !deleting) setPendingDelete(null)
      else if (formOpen && !saving) setFormOpen(false)
      else if (selectedMedicine) setSelectedMedicine(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pendingDelete, deleting, formOpen, saving, selectedMedicine])

  const categoryOptions = useMemo(() => {
    const merged = new Set(commonCategories)
    for (const item of medicines) {
      if (item.category) merged.add(item.category)
    }
    return Array.from(merged).sort()
  }, [medicines])

const safeLowStockItems = useMemo(
    () => (Array.isArray(lowStockItems) ? lowStockItems : []),
    [lowStockItems],
  )

  const lowStockCount = useMemo(
    () => safeLowStockItems.filter((item) => item.stockStatus === 'LOW_STOCK').length,
    [safeLowStockItems],
  )

  const outOfStockCount = useMemo(
    () => safeLowStockItems.filter((item) => item.stockStatus === 'OUT_OF_STOCK').length,
    [safeLowStockItems],
  )

  const usingLowStockEndpointView =
    canManage && (statusFilter === 'LOW_STOCK' || statusFilter === 'OUT_OF_STOCK')

  const filteredLowStockItems = useMemo(() => {
    if (!usingLowStockEndpointView) return []
    const needle = appliedQuery.trim().toLowerCase()
    return safeLowStockItems.filter((item) => {
      if (item.stockStatus !== statusFilter) return false
      if (needle && !item.name?.toLowerCase().includes(needle)) return false
      return true
    })
  }, [usingLowStockEndpointView, safeLowStockItems, statusFilter, appliedQuery])

  const visibleMedicines = useMemo(() => {
    if (statusFilter === 'ALL') return medicines
    return medicines.filter((item) => {
      const status = resolveStockStatus(item.stock, item.stockStatus)
      if (statusFilter === 'EXPIRED') return isMedicineExpired(item)
      if (statusFilter === 'LOW_STOCK') return status === 'LOW_STOCK'
      if (statusFilter === 'OUT_OF_STOCK') return status === 'OUT_OF_STOCK'
      return true
    })
  }, [medicines, statusFilter])

  function applySearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(0)
    setAppliedQuery(queryInput.trim())
    setAppliedCategory(categoryInput.trim())
  }

  function resetFilters() {
    setQueryInput('')
    setCategoryInput('')
    setAppliedQuery('')
    setAppliedCategory('')
    setStatusFilter('ALL')
    setPage(0)
  }

  function openCreateForm() {
    setError('')
    setNotice('')
    setFormError('')
    setEditingId(null)
    setFormValues(emptyFormValues)
    setFormOpen(true)
  }

  async function openEditForm(medicineId: number, fallback?: Medicine) {
    setError('')
    setNotice('')
    setFormError('')
    setLoadingFormRecord(medicineId)
    try {
      const { data } = await medicineApi.get(medicineId)
      setEditingId(medicineId)
      setFormValues(formValuesFromMedicine(data))
      setFormOpen(true)
    } catch (requestError: unknown) {
      if (fallback) {
        setEditingId(medicineId)
        setFormValues(formValuesFromMedicine(fallback))
        setFormOpen(true)
      } else {
        setError(getApiErrorMessage(requestError, 'Medicine details could not be loaded for editing.'))
      }
    } finally {
      setLoadingFormRecord(null)
    }
  }

  async function openDetails(medicine: Medicine) {
    setError('')
    setLoadingDetailId(medicine.id)
    try {
      const { data } = await medicineApi.get(medicine.id)
      setSelectedMedicine(data)
    } catch {
      setSelectedMedicine(medicine)
    } finally {
      setLoadingDetailId(null)
    }
  }

  async function submitMedicineForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    const validation = validateMedicineForm(formValues)
    if (validation.error || !validation.payload) {
      setFormError(validation.error ?? 'Check the medicine details and try again.')
      return
    }

    setSaving(true)
    try {
      if (editingId === null) {
        const { data } = await medicineApi.create(validation.payload)
        setNotice(`"${data.name}" added to medicine inventory.`)
      } else {
        const { data } = await medicineApi.update(editingId, validation.payload)
        setNotice(`"${data.name}" updated successfully.`)
      }
      setFormOpen(false)
      setEditingId(null)
      setFormValues(emptyFormValues)
      setRefreshKey((current) => current + 1)
    } catch (requestError: unknown) {
      setFormError(getApiErrorMessage(requestError, 'Medicine details could not be saved.'))
    } finally {
      setSaving(false)
    }
  }

  async function confirmDeactivate() {
    if (!pendingDelete) return
    setError('')
    setNotice('')
    setDeleting(true)
    try {
      const { data } = await medicineApi.remove(pendingDelete.id)
      setNotice(data.message || `${pendingDelete.name} deactivated.`)
      setPendingDelete(null)
      setRefreshKey((current) => current + 1)
    } catch (requestError: unknown) {
      setPendingDelete(null)
      setError(getApiErrorMessage(requestError, 'Medicine could not be deactivated.'))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="page-stack">
      <section className="welcome-row">
        <div>
          <span className="eyebrow">{canManage ? 'PHARMACY INVENTORY' : 'MEDICINE CATALOGUE'}</span>
          <h2>{canManage ? 'Medicine master & stock' : 'Available medicines'}</h2>
          <p>
            {canManage
              ? 'Maintain active medicines, monitor low-stock and expired batches, and update stock counts.'
              : 'Search active clinic medicines, check pricing, and verify stock availability.'}
          </p>
        </div>
        {canManage && (
          <button type="button" className="button button-primary" onClick={openCreateForm}>
            <Plus size={16} /> Add medicine
          </button>
        )}
      </section>

      {canManage && (
        <section className="metric-grid" aria-label="Inventory summary">
          <article className="metric-card">
            <span>Active catalogue</span>
            <strong>{loading ? '—' : totalElements}</strong>
            <small>Medicines matching query</small>
          </article>
          <article className="metric-card">
            <span>Low stock (&lt; 10)</span>
            <strong>{lowStockLoading ? '—' : lowStockCount}</strong>
            <small>Needs replenishment soon</small>
          </article>
          <article className="metric-card">
            <span>Out of stock</span>
            <strong>{lowStockLoading ? '—' : outOfStockCount}</strong>
            <small>Zero units available</small>
          </article>
        </section>
      )}

      {canManage && lowStockItems.length > 0 && (
        <section className="content-panel stock-alert-panel" aria-label="Low stock alerts">
          <div className="section-heading">
            <div className="stock-alert-title">
              <AlertTriangle size={18} />
              <div>
                <span className="eyebrow">STOCK WATCH</span>
                <h2>Low &amp; out-of-stock alerts</h2>
              </div>
            </div>
            <span className="section-count">{lowStockItems.length} flagged</span>
          </div>
          <div className="stock-alert-strip">
            {lowStockItems.map((item) => (
              <div className="stock-alert-chip" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <small>{item.stock} units left</small>
                </div>
                <span className={`status-badge ${stockBadgeClass(item.stockStatus)}`}>
                  {stockStatusLabel(item.stockStatus)}
                </span>
                <button
                  type="button"
                  className="icon-action"
                  disabled={loadingFormRecord === item.id}
                  onClick={() => void openEditForm(item.id)}
                >
                  Restock
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {error && <p className="inline-error" role="alert">{error}</p>}
      {notice && <p className="inline-success" role="status">{notice}</p>}

      <form className="medicine-toolbar" onSubmit={applySearch}>
        <label className="form-field">
          <span>Search medicine</span>
          <input
            type="search"
            placeholder="e.g. Paracetamol"
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
          />
        </label>
        <label className="form-field">
          <span>Category</span>
          <input
            type="text"
            list="medicine-category-options"
            placeholder="All categories"
            value={categoryInput}
            onChange={(event) => setCategoryInput(event.target.value)}
          />
          <datalist id="medicine-category-options">
            {categoryOptions.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
        </label>
        <label className="form-field">
          <span>Stock &amp; expiry filter</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as StockFilter)}
          >
            <option value="ALL">All active</option>
            <option value="LOW_STOCK">Low stock (&lt; 10)</option>
            <option value="OUT_OF_STOCK">Out of stock (0)</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </label>
        <div className="medicine-toolbar-actions">
          <button type="submit" className="button button-primary">
            <Search size={15} /> Search
          </button>
          {(appliedQuery || appliedCategory || statusFilter !== 'ALL') && (
            <button type="button" className="button button-secondary" onClick={resetFilters}>
              <RotateCcw size={15} /> Reset
            </button>
          )}
        </div>
      </form>

      <section className="content-panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">CATALOGUE</span>
            <h2>
              {usingLowStockEndpointView
                ? statusFilter === 'LOW_STOCK'
                  ? 'Low-stock medicines'
                  : 'Out-of-stock medicines'
                : 'Medicines'}
            </h2>
          </div>
          <span className="section-count">
            {usingLowStockEndpointView
              ? `${filteredLowStockItems.length} records`
              : `${visibleMedicines.length} shown · ${totalElements} total`}
          </span>
        </div>

        {statusFilter === 'EXPIRED' && totalPages > 1 && (
          <p className="field-caption inventory-filter-note">
            Showing expired medicines from the current page. Use pagination below to inspect additional pages.
          </p>
        )}

        {(usingLowStockEndpointView ? lowStockLoading : loading) ? (
          <div className="loading-rows"><span /><span /><span /></div>
        ) : usingLowStockEndpointView ? (
          filteredLowStockItems.length ? (
            <div className="medicine-table">
              <div className="medicine-table-head medicine-table-low-stock">
                <span>Medicine</span>
                <span>Stock</span>
                <span>Status</span>
                <span>Actions</span>
              </div>
              {filteredLowStockItems.map((item) => (
                <div className="medicine-table-row medicine-table-low-stock" key={item.id}>
                  <strong>
                    {item.name}
                    <small>ID #{item.id}</small>
                  </strong>
                  <span className="mono">{item.stock} units</span>
                  <span>
                    <span className={`status-badge ${stockBadgeClass(item.stockStatus)}`}>
                      {stockStatusLabel(item.stockStatus)}
                    </span>
                  </span>
                  <div className="medicine-row-actions">
                    <button
                      type="button"
                      className="icon-action"
                      disabled={loadingFormRecord === item.id}
                      onClick={() => void openEditForm(item.id)}
                    >
                      <Edit3 size={14} /> Update stock
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-panel">
              <Package size={24} />
              <strong>No medicines match this stock alert filter</strong>
              <p>Try resetting filters or switching back to all active medicines.</p>
            </div>
          )
        ) : visibleMedicines.length ? (
          <>
            <div className="medicine-table">
              <div className={`medicine-table-head${canManage ? '' : ' medicine-table-readonly'}`}>
                <span>Medicine</span>
                <span>Category</span>
                <span>Price</span>
                <span>Stock</span>
                <span>Expiry</span>
                <span>Status</span>
                <span>Actions</span>
              </div>
              {visibleMedicines.map((medicine) => {
                const stockStatus = resolveStockStatus(medicine.stock, medicine.stockStatus)
                const expired = isMedicineExpired(medicine)
                return (
                  <div
                    className={`medicine-table-row${canManage ? '' : ' medicine-table-readonly'}`}
                    key={medicine.id}
                  >
                    <strong>
                      {medicine.name}
                      <small>ID #{medicine.id}</small>
                    </strong>
                    <span>{medicine.category}</span>
                    <span className="mono">{formatPrice(medicine.price)}</span>
                    <span className="mono">{medicine.stock}</span>
                    <span className={expired ? 'expired-date-text' : ''}>
                      {formatExpiryDate(medicine.expiryDate)}
                    </span>
                    <div className="medicine-badges">
                      <span className={`status-badge ${stockBadgeClass(stockStatus)}`}>
                        {stockStatusLabel(stockStatus)}
                      </span>
                      {expired && (
                        <span className="status-badge status-cancelled">EXPIRED</span>
                      )}
                    </div>
                    <div className="medicine-row-actions">
                      <button
                        type="button"
                        className="icon-action"
                        disabled={loadingDetailId === medicine.id}
                        aria-label={`View details for ${medicine.name}`}
                        onClick={() => void openDetails(medicine)}
                      >
                        <Eye size={14} /><span>Details</span>
                      </button>
                      {canManage && (
                        <>
                          <button
                            type="button"
                            className="icon-action"
                            disabled={loadingFormRecord === medicine.id}
                            aria-label={`Edit ${medicine.name}`}
                            onClick={() => void openEditForm(medicine.id, medicine)}
                          >
                            <Edit3 size={14} /><span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="icon-action no-show-action"
                            aria-label={`Deactivate ${medicine.name}`}
                            onClick={() => setPendingDelete(medicine)}
                          >
                            <Trash2 size={14} /><span>Deactivate</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {totalPages > 1 && (
              <div className="pagination-controls">
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={page === 0 || loading}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </button>
                <span>Page {page + 1} of {totalPages}</span>
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={page + 1 >= totalPages || loading}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="empty-panel">
            <Package size={24} />
            <strong>No medicines found</strong>
            <p>
              {appliedQuery || appliedCategory || statusFilter !== 'ALL'
                ? 'Try clearing your search or changing the active filters.'
                : canManage
                  ? 'Add your first medicine to start tracking stock and expiry.'
                  : 'No active medicines are listed in the catalogue right now.'}
            </p>
          </div>
        )}
      </section>

      {formOpen && canManage && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget && !saving) setFormOpen(false)
          }}
        >
          <div
            className="confirm-dialog medicine-form-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="medicine-form-title"
          >
            <header className="confirm-dialog-header">
              <span className="eyebrow">{editingId === null ? 'NEW MEDICINE' : `EDIT MEDICINE #${editingId}`}</span>
              <h3 id="medicine-form-title">
                {editingId === null ? 'Add medicine to catalogue' : 'Update medicine details'}
              </h3>
            </header>
            <form onSubmit={(event) => void submitMedicineForm(event)}>
              <div className="confirm-dialog-body medicine-form-grid">
                {formError && <p className="inline-error form-wide" role="alert">{formError}</p>}
                <label className="form-field form-wide">
                  <span>Medicine name</span>
                  <input
                    required
                    maxLength={150}
                    placeholder="e.g. Paracetamol 500mg"
                    value={formValues.name}
                    onChange={(event) => setFormValues((current) => ({ ...current, name: event.target.value }))}
                  />
                </label>
                <label className="form-field">
                  <span>Category</span>
                  <input
                    required
                    list="medicine-category-options"
                    placeholder="e.g. Analgesic"
                    value={formValues.category}
                    onChange={(event) => setFormValues((current) => ({ ...current, category: event.target.value }))}
                  />
                </label>
                <label className="form-field">
                  <span>Expiry date</span>
                  <input
                    type="date"
                    required
                    value={formValues.expiryDate}
                    onChange={(event) => setFormValues((current) => ({ ...current, expiryDate: event.target.value }))}
                  />
                </label>
                <label className="form-field">
                  <span>Price (₹)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    placeholder="25.00"
                    value={formValues.price}
                    onChange={(event) => setFormValues((current) => ({ ...current, price: event.target.value }))}
                  />
                </label>
                <label className="form-field">
                  <span>Stock quantity</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    placeholder="100"
                    value={formValues.stock}
                    onChange={(event) => setFormValues((current) => ({ ...current, stock: event.target.value }))}
                  />
                </label>
                <label className="form-field form-wide">
                  <span>Description</span>
                  <textarea
                    rows={3}
                    placeholder="Dosage form, pack size, or clinical notes"
                    value={formValues.description}
                    onChange={(event) => setFormValues((current) => ({ ...current, description: event.target.value }))}
                  />
                </label>
              </div>
              <footer className="confirm-dialog-footer">
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={saving}
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="button button-primary" disabled={saving}>
                  {saving ? 'Saving…' : editingId === null ? 'Create medicine' : 'Save changes'}
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      {pendingDelete && canManage && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget && !deleting) setPendingDelete(null)
          }}
        >
          <div
            className="confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="medicine-delete-title"
            aria-describedby="medicine-delete-body"
          >
            <header className="confirm-dialog-header">
              <span className="eyebrow">DEACTIVATE MEDICINE</span>
              <h3 id="medicine-delete-title">Deactivate {pendingDelete.name}?</h3>
            </header>
            <div className="confirm-dialog-body">
              <p id="medicine-delete-body">
                This soft-deletes the medicine from the active catalogue (`is_active = false`) while preserving historical prescription and order references.
              </p>
            </div>
            <footer className="confirm-dialog-footer">
              <button
                type="button"
                className="button button-secondary"
                disabled={deleting}
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="button button-danger"
                disabled={deleting}
                onClick={() => void confirmDeactivate()}
              >
                {deleting ? 'Deactivating…' : 'Deactivate'}
              </button>
            </footer>
          </div>
        </div>
      )}

      {selectedMedicine && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedMedicine(null)
          }}
        >
          <div
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="medicine-detail-title"
          >
            <header className="confirm-dialog-header">
              <span className="eyebrow">{selectedMedicine.category} · ID #{selectedMedicine.id}</span>
              <h3 id="medicine-detail-title">{selectedMedicine.name}</h3>
            </header>
            <div className="confirm-dialog-body medicine-detail-body">
              <p>{selectedMedicine.description || 'No description provided.'}</p>
              <div className="medicine-detail-grid">
                <div><span>Price</span><strong>{formatPrice(selectedMedicine.price)}</strong></div>
                <div><span>Stock</span><strong>{selectedMedicine.stock} units</strong></div>
                <div><span>Expiry</span><strong>{formatExpiryDate(selectedMedicine.expiryDate)}</strong></div>
                <div>
                  <span>Status</span>
                  <div className="medicine-badges">
                    <span className={`status-badge ${stockBadgeClass(resolveStockStatus(selectedMedicine.stock, selectedMedicine.stockStatus))}`}>
                      {stockStatusLabel(resolveStockStatus(selectedMedicine.stock, selectedMedicine.stockStatus))}
                    </span>
                    {isMedicineExpired(selectedMedicine) && (
                      <span className="status-badge status-cancelled">EXPIRED</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <footer className="confirm-dialog-footer">
              <button
                type="button"
                className="button button-primary"
                onClick={() => setSelectedMedicine(null)}
              >
                Close
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  )
}
