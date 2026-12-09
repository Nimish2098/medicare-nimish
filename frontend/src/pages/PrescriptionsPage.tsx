import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  Pill,
  Plus,
  Printer,
  Search,
  Trash2,
} from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { getApiErrorMessage } from '../services/errors'
import { medicineApi, pharmacySaleApi, prescriptionApi } from '../services/healthcare'
import type {
  Medicine,
  Page,
  PharmacySaleSummary,
  PrescriptionDetail,
  PrescriptionItemDetail,
  PrescriptionItemRequest,
  PrescriptionSummary,
} from '../types'

type EditablePrescriptionItem = PrescriptionItemRequest & { medicineName: string }

function medicineResults(data: Medicine[] | Page<Medicine>) {
  const medicines = Array.isArray(data) ? data : data.content
  return medicines.filter((medicine) => medicine.isActive !== false)
}

function formatCurrency(value: number) {
  return value.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })
}

async function editableItemsFrom(detail: PrescriptionDetail): Promise<EditablePrescriptionItem[]> {
  return Promise.all(detail.items.map(async (item: PrescriptionItemDetail) => {
    let medicineId = item.medicineId ?? item.medicine?.id
    if (medicineId == null) {
      const { data } = await medicineApi.searchActive(item.medicineName)
      medicineId = medicineResults(data)
        .find((medicine) => medicine.name.trim().toLowerCase() === item.medicineName.trim().toLowerCase())
        ?.id
    }
    if (medicineId == null) {
      throw new Error(`Could not match ${item.medicineName} to an active medicine, so this prescription cannot be edited safely.`)
    }
    return {
      medicineId,
      medicineName: item.medicineName,
      dose: item.dose,
      frequency: item.frequency,
      duration: item.duration,
      quantity: item.quantity,
    }
  }))
}

function conflictPrescriptionId(error: unknown) {
  if (!axios.isAxiosError(error)) return null
  const body: unknown = error.response?.data
  if (typeof body !== 'object' || body === null) return null
  const data = body as {
    id?: unknown
    prescriptionId?: unknown
    prescription?: { id?: unknown }
  }
  const id = data.prescriptionId ?? data.id ?? data.prescription?.id
  return typeof id === 'number' && Number.isInteger(id) && id > 0 ? id : null
}

export function PrescriptionEditorPage() {
  const { appointmentId: appointmentIdParam } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const appointmentId = Number(appointmentIdParam)
  const requestedPrescriptionId = Number(searchParams.get('prescriptionId'))
  const [prescriptionId, setPrescriptionId] = useState<number | null>(
    Number.isInteger(requestedPrescriptionId) && requestedPrescriptionId > 0
      ? requestedPrescriptionId
      : null,
  )
  const [items, setItems] = useState<EditablePrescriptionItem[]>([])
  const [notes, setNotes] = useState('')
  const [medicineQuery, setMedicineQuery] = useState('')
  const [medicineResultsState, setMedicineResultsState] = useState<Medicine[]>([])
  const [medicineLoading, setMedicineLoading] = useState(false)
  const [medicineError, setMedicineError] = useState('')
  const [prescriptionLoading, setPrescriptionLoading] = useState(prescriptionId !== null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const query = medicineQuery.trim()
    if (query.length < 2) {
      setMedicineResultsState([])
      setMedicineError('')
      setMedicineLoading(false)
      return
    }
    let active = true
    const timeout = window.setTimeout(() => {
      setMedicineLoading(true)
      setMedicineError('')
      medicineApi.searchActive(query)
        .then(({ data }) => {
          if (active) setMedicineResultsState(medicineResults(data))
        })
        .catch((requestError: unknown) => {
          if (active) setMedicineError(getApiErrorMessage(requestError, 'Medicine search is unavailable. Try again.'))
        })
        .finally(() => { if (active) setMedicineLoading(false) })
    }, 250)
    return () => {
      active = false
      window.clearTimeout(timeout)
    }
  }, [medicineQuery])

  useEffect(() => {
    if (prescriptionId === null) return
    let active = true
    setPrescriptionLoading(true)
    setError('')
    prescriptionApi.get(prescriptionId)
      .then(async ({ data }) => {
        const editableItems = await editableItemsFrom(data)
        if (!active) return
        setNotes(data.notes || '')
        setItems(editableItems)
        setSaved(false)
      })
      .catch((requestError: unknown) => {
        if (active) setError(requestError instanceof Error && !axios.isAxiosError(requestError)
          ? requestError.message
          : getApiErrorMessage(requestError, 'The existing prescription could not be loaded.'))
      })
      .finally(() => { if (active) setPrescriptionLoading(false) })
    return () => { active = false }
  }, [prescriptionId])

  function addMedicine(medicine: Medicine) {
    if (items.some((item) => item.medicineId === medicine.id)) return
    setItems((current) => [...current, {
      medicineId: medicine.id,
      medicineName: medicine.name,
      dose: '',
      frequency: '',
      duration: '',
      quantity: 1,
    }])
    setMedicineQuery('')
    setMedicineResultsState([])
    setMedicineError('')
  }

  function updateItem(index: number, patch: Partial<EditablePrescriptionItem>) {
    setItems((current) => current.map((item, itemIndex) =>
      itemIndex === index ? { ...item, ...patch } : item,
    ))
  }

  async function savePrescription(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!items.length) {
      setError('Add at least one medicine before saving the prescription.')
      return
    }
    if (items.some((item) => !Number.isInteger(item.quantity) || item.quantity < 1)) {
      setError('Each medicine quantity must be a whole number greater than zero.')
      return
    }
    const prescriptionItems = items.map(({ medicineId, dose, frequency, duration, quantity }) => ({
      medicineId,
      dose: dose.trim(),
      frequency: frequency.trim(),
      duration: duration.trim(),
      quantity,
    }))
    setSaving(true)
    try {
      if (prescriptionId !== null) {
        const { data } = await prescriptionApi.update(prescriptionId, { notes: notes.trim(), items: prescriptionItems })
        setPrescriptionId(data.id || prescriptionId)
        setNotice('Prescription updated successfully.')
      } else {
        const { data } = await prescriptionApi.create({
          appointmentId,
          notes: notes.trim(),
          items: prescriptionItems,
        })
        if (data.id) {
          setPrescriptionId(data.id)
          setSearchParams({ prescriptionId: String(data.id) }, { replace: true })
        }
        setNotice('Prescription saved successfully.')
      }
      setSaved(true)
    } catch (requestError: unknown) {
      if (axios.isAxiosError(requestError) && requestError.response?.status === 409) {
        const existingId = conflictPrescriptionId(requestError)
        if (existingId !== null) {
          setPrescriptionId(existingId)
          setSearchParams({ prescriptionId: String(existingId) }, { replace: true })
          setError('A prescription already exists for this appointment. The existing prescription is being opened so you can edit it.')
        } else {
          const serverMessage = getApiErrorMessage(requestError, '')
          setError(`A prescription already exists for this appointment.${serverMessage ? ` ${serverMessage}` : ' Refresh the queue or ask your clinic administrator to locate it for editing.'}`)
        }
      } else {
        setError(getApiErrorMessage(requestError, 'The prescription could not be saved. Check the details and try again.'))
      }
    } finally {
      setSaving(false)
    }
  }

  if (!Number.isInteger(appointmentId) || appointmentId < 1) {
    return <p className="inline-error" role="alert">This appointment link is invalid.</p>
  }

  return (
    <div className="page-stack">
      <Link className="text-link prescription-back-link" to="/dashboard/doctor"><ArrowLeft size={15} /> Back to today’s queue</Link>
      <section className="page-intro">
        <span className="eyebrow">CLINICAL WORKSPACE</span>
        <h2>{prescriptionId === null ? 'Write a prescription' : 'Edit prescription'}</h2>
        <p>Appointment #{appointmentId} · Add active medicines and clear instructions for the patient.</p>
      </section>

      {error && <p className="inline-error" role="alert">{error}</p>}
      {notice && <p className="inline-success" role="status">{notice}</p>}

      {prescriptionLoading ? (
        <div className="loading-rows" aria-label="Loading prescription"><span /><span /></div>
      ) : (
        <form className="page-stack prescription-editor" onSubmit={(event) => void savePrescription(event)}>
          <section className="content-panel">
            <div className="section-heading">
              <div><span className="eyebrow">MEDICINE SEARCH</span><h2>Add items</h2></div>
              <Pill size={20} />
            </div>
            <label className="form-field">
              <span>Search active medicines</span>
              <span className="input-wrap"><Search size={17} /><input value={medicineQuery} onChange={(event) => setMedicineQuery(event.target.value)} onKeyDown={(event) => {
                if (event.key === 'Enter') event.preventDefault()
              }} placeholder="Type at least two characters" autoComplete="off" /></span>
            </label>
            {medicineError && <p className="inline-error" role="alert">{medicineError}</p>}
            {medicineLoading && <p className="prescription-helper">Searching active medicines…</p>}
            {!medicineLoading && medicineQuery.trim().length >= 2 && !medicineError && (
              medicineResultsState.length ? (
                <div className="medicine-search-results" role="list">
                  {medicineResultsState.map((medicine) => {
                    const alreadyAdded = items.some((item) => item.medicineId === medicine.id)
                    return (
                      <div className="medicine-search-result" key={medicine.id} role="listitem">
                        <span><strong>{medicine.name}</strong><small>{medicine.category}</small></span>
                        <button type="button" className="button button-secondary" disabled={alreadyAdded} onClick={() => addMedicine(medicine)}>
                          <Plus size={15} /> {alreadyAdded ? 'Added' : 'Add'}
                        </button>
                      </div>
                    )
                  })}
                </div>
              ) : <p className="prescription-helper">No active medicines match this search.</p>
            )}
          </section>

          <section className="content-panel">
            <div className="section-heading">
              <div><span className="eyebrow">PRESCRIPTION</span><h2>Medicine instructions</h2></div>
              <span className="section-count">{items.length} items</span>
            </div>
            {items.length ? (
              <div className="prescription-item-list">
                {items.map((item, index) => (
                  <fieldset className="prescription-item" key={`${item.medicineId}-${index}`}>
                    <legend>{item.medicineName}</legend>
                    <button
                      type="button"
                      className="prescription-remove"
                      aria-label={`Remove ${item.medicineName}`}
                      onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                    ><Trash2 size={16} /><span>Remove</span></button>
                    <div className="prescription-item-fields">
                      <label className="form-field"><span>Dose</span><input required maxLength={100} value={item.dose} onChange={(event) => updateItem(index, { dose: event.target.value })} placeholder="e.g. 1 tablet" /></label>
                      <label className="form-field"><span>Frequency</span><input required maxLength={100} value={item.frequency} onChange={(event) => updateItem(index, { frequency: event.target.value })} placeholder="e.g. twice daily" /></label>
                      <label className="form-field"><span>Duration</span><input required maxLength={100} value={item.duration} onChange={(event) => updateItem(index, { duration: event.target.value })} placeholder="e.g. 5 days" /></label>
                      <label className="form-field"><span>Quantity</span><input required type="number" min="1" step="1" value={item.quantity} onChange={(event) => updateItem(index, { quantity: Number(event.target.value) })} /></label>
                    </div>
                  </fieldset>
                ))}
              </div>
            ) : (
              <div className="empty-panel prescription-empty"><Pill size={24} /><strong>No medicines added yet</strong><p>Search for an active medicine above to begin.</p></div>
            )}
            <label className="form-field prescription-notes">
              <span>Notes for the patient</span>
              <textarea rows={4} maxLength={2000} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Optional instructions or care notes" />
            </label>
            <div className="prescription-form-actions">
              <Link className="button button-secondary" to="/dashboard/doctor">Cancel</Link>
              <button className="button button-primary" type="submit" disabled={saving || prescriptionLoading || saved}>
                <FileText size={16} /> {saving ? 'Saving…' : prescriptionId === null ? 'Save prescription' : 'Update prescription'}
              </button>
            </div>
          </section>
        </form>
      )}
    </div>
  )
}

function displayPerson(person: PrescriptionDetail['doctor']) {
  return typeof person === 'string' ? person : person.name || '—'
}

function displayDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T00:00:00` : value)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function printPrescription() {
  document.body.classList.add('printing-prescription')
  try {
    window.print()
  } finally {
    document.body.classList.remove('printing-prescription')
  }
}

export function PatientPrescriptionsSection() {
  const [expanded, setExpanded] = useState(false)
  const [prescriptions, setPrescriptions] = useState<PrescriptionSummary[]>([])
  const [listLoading, setListLoading] = useState(false)
  const [listLoaded, setListLoaded] = useState(false)
  const [purchases, setPurchases] = useState<PharmacySaleSummary[]>([])
  const [purchasesLoading, setPurchasesLoading] = useState(false)
  const [purchasesLoaded, setPurchasesLoaded] = useState(false)
  const [purchasesRetry, setPurchasesRetry] = useState(0)
  const [purchasesError, setPurchasesError] = useState('')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [detail, setDetail] = useState<PrescriptionDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [error, setError] = useState('')
  const [pdfAction, setPdfAction] = useState<'open' | 'download' | null>(null)

  useEffect(() => {
    if (!expanded || listLoaded) return
    let active = true
    setListLoading(true)
    setError('')
    prescriptionApi.my()
      .then(({ data }) => {
        if (!active) return
        setPrescriptions(data)
        setListLoaded(true)
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError, 'Your prescriptions could not be loaded. Try again.'))
      })
      .finally(() => { if (active) setListLoading(false) })
    return () => { active = false }
  }, [expanded, listLoaded])

  useEffect(() => {
    if (!expanded || purchasesLoaded) return
    let active = true
    setPurchasesLoading(true)
    setPurchasesError('')
    pharmacySaleApi.my()
      .then(({ data }) => {
        if (!active) return
        setPurchases(Array.isArray(data) ? data : [])
        setPurchasesLoaded(true)
      })
      .catch((requestError: unknown) => {
        if (active) setPurchasesError(getApiErrorMessage(requestError, 'Your pharmacy purchases could not be loaded. Try again.'))
      })
      .finally(() => { if (active) setPurchasesLoading(false) })
    return () => { active = false }
  }, [expanded, purchasesLoaded, purchasesRetry])

  useEffect(() => {
    if (selectedId === null) {
      setDetail(null)
      return
    }
    let active = true
    setDetailLoading(true)
    setError('')
    prescriptionApi.get(selectedId)
      .then(({ data }) => { if (active) setDetail(data) })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError, 'Prescription details could not be loaded.'))
      })
      .finally(() => { if (active) setDetailLoading(false) })
    return () => { active = false }
  }, [selectedId])

  async function handlePdf(action: 'open' | 'download') {
    setPdfAction(action)
    setError('')
    const popup = action === 'open' ? window.open('', '_blank') : null
    if (action === 'open' && !popup) {
      setError('Your browser blocked the PDF tab. Allow pop-ups or use Download PDF instead.')
      setPdfAction(null)
      return
    }
    try {
      const { data } = await prescriptionApi.pdf(selectedId!)
      const url = URL.createObjectURL(data)
      if (popup) {
        popup.location.href = url
      } else {
        const link = document.createElement('a')
        link.href = url
        link.download = `prescription-${selectedId}.pdf`
        document.body.appendChild(link)
        link.click()
        link.remove()
      }
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (requestError: unknown) {
      popup?.close()
      setError(getApiErrorMessage(requestError, 'The prescription PDF could not be retrieved.'))
    } finally {
      setPdfAction(null)
    }
  }

  return (
    <section className="content-panel patient-prescriptions-panel">
      <div className="section-heading">
        <div><span className="eyebrow">CLINICAL RECORDS</span><h2>My prescriptions</h2></div>
        <button
          type="button"
          className="button button-secondary prescription-expand-button"
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
        >
          <FileText size={16} /> {expanded ? 'Collapse' : 'View prescriptions'}
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>
      {expanded && (
        <div className="prescription-patient-content">
          {error && <p className="inline-error" role="alert">{error}</p>}
          {listLoading ? (
            <div className="loading-rows"><span /><span /></div>
          ) : prescriptions.length ? (
            <div className="prescription-history">
              {prescriptions.map((prescription) => {
                const purchasesArray = Array.isArray(purchases) ? purchases : []
                const relatedPurchase = purchasesArray.find((purchase) => purchase.prescriptionId === prescription.id)
                return (
                  <div className="prescription-history-entry" key={prescription.id}>
                    <button
                      type="button"
                      className={`prescription-history-row${selectedId === prescription.id ? ' selected' : ''}`}
                      aria-expanded={selectedId === prescription.id}
                      onClick={() => setSelectedId((current) => current === prescription.id ? null : prescription.id)}
                    >
                      <span className="prescription-history-icon"><FileText size={17} /></span>
                      <span className="prescription-history-info">
                        <strong>{prescription.doctorName}</strong>
                        <small>Appointment {displayDate(prescription.appointmentDate)} · Issued {displayDate(prescription.createdAt)}</small>
                      </span>
                      <span className="mono">#{prescription.id}</span>
                      {selectedId === prescription.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    {relatedPurchase && (
                      <Link
                        className="prescription-purchase-link"
                        to={`/dashboard/patient/purchases/${relatedPurchase.id}`}
                      >
                        <ExternalLink size={14} /> Receipt
                      </Link>
                    )}
                  </div>
                )
              })}
            </div>
          ) : !error ? (
            <div className="empty-panel"><FileText size={24} /><strong>No prescriptions yet</strong><p>Prescriptions from your completed appointments will appear here.</p></div>
          ) : null}
          {selectedId !== null && (
            detailLoading ? <div className="loading-rows"><span /></div> : detail && (
              <article className="prescription-print-area">
                <header className="prescription-detail-heading">
                  <div><span className="eyebrow">PRESCRIPTION #{detail.id}</span><h3>Care instructions</h3></div>
                  <div className="prescription-detail-actions">
                    <button type="button" className="button button-secondary" disabled={pdfAction !== null} onClick={() => void handlePdf('open')}>
                      <ExternalLink size={15} /> {pdfAction === 'open' ? 'Opening…' : 'Open PDF'}
                    </button>
                    <button type="button" className="button button-secondary" disabled={pdfAction !== null} onClick={() => void handlePdf('download')}>
                      <Download size={15} /> {pdfAction === 'download' ? 'Downloading…' : 'Download PDF'}
                    </button>
                    <button type="button" className="button button-secondary" onClick={printPrescription}>
                      <Printer size={15} /> Print
                    </button>
                  </div>
                </header>
                <div className="prescription-person-grid">
                  <div><span>Doctor</span><strong>{displayPerson(detail.doctor)}</strong></div>
                  <div><span>Patient</span><strong>{displayPerson(detail.patient)}</strong></div>
                </div>
                {detail.notes && <p className="prescription-detail-notes">{detail.notes}</p>}
                <div className="prescription-detail-items">
                  {detail.items.map((item, index) => (
                    <div className="prescription-detail-item" key={item.id ?? `${item.medicineName}-${index}`}>
                      <div><strong>{item.medicineName}</strong><span>{item.dose} · {item.frequency} · {item.duration}</span></div>
                      <small>Quantity: {item.quantity}</small>
                    </div>
                  ))}
                </div>
              </article>
            )
          )}
          <section className="patient-purchases-section" aria-labelledby="patient-purchases-heading">
            <h3 id="patient-purchases-heading">My pharmacy purchases</h3>
            {purchasesError && (
              <div className="purchase-error">
                <p className="inline-error" role="alert">{purchasesError}</p>
                <button type="button" className="button button-secondary" onClick={() => setPurchasesRetry((current) => current + 1)}>
                  Try again
                </button>
              </div>
            )}
            {purchasesLoading ? (
              <div className="loading-rows"><span /></div>
            ) : purchases.length ? (
              <div className="purchase-list">
                {purchases.map((purchase) => (
                  <article className="purchase-list-row" key={purchase.id}>
                    <div className="purchase-list-info">
                      <strong>{purchase.saleReference}</strong>
                      <small>Purchase #{purchase.id} · Prescription #{purchase.prescriptionId} · {displayDate(purchase.createdAt)}</small>
                    </div>
                    <span className="purchase-item-count">{purchase.itemCount} {purchase.itemCount === 1 ? 'item' : 'items'}</span>
                    <span className="status-badge">{purchase.paymentStatus}</span>
                    <strong className="purchase-list-amount">{formatCurrency(purchase.totalAmount)}</strong>
                    <Link className="button button-secondary purchase-receipt-link" to={`/dashboard/patient/purchases/${purchase.id}`}>
                      View receipt
                    </Link>
                  </article>
                ))}
              </div>
            ) : purchasesLoaded && !purchasesError ? (
              <p className="purchase-empty">No pharmacy purchases are available yet.</p>
            ) : null}
          </section>
        </div>
      )}
    </section>
  )
}
