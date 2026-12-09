import { useEffect, useMemo, useState } from 'react'
import { Check, Clock3, FileText, Beaker, Users, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { doctorApi } from '../services/healthcare'
import { getApiErrorMessage } from '../services/errors'
import { DoctorLabOrdering } from '../components/DoctorLabOrdering'
import type { DoctorPatient, DoctorQueueItem } from '../types'

type PendingQueueAction = {
  item: DoctorQueueItem
  action: 'complete' | 'no-show'
}

type LabOrderingModal = {
  appointmentId: number
  patientName: string
} | null

function formatTime(time: string) {
  const [hours, minutes] = time.split(':')
  const hour = Number(hours)
  return `${hour % 12 || 12}:${minutes} ${hour >= 12 ? 'PM' : 'AM'}`
}

function Status({ status }: { status: DoctorQueueItem['status'] }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{status.replace('_', ' ')}</span>
}

function formatPatientSummary(patient: DoctorQueueItem['patient']) {
  const parts: string[] = []
  if (patient.age != null) parts.push(`Age ${patient.age}`)
  parts.push(patient.bloodGroup || 'Blood group not provided')
  return parts.join(' · ')
}

function formatPatientMeta(patient: DoctorPatient, includePhone: boolean) {
  const parts: string[] = []
  if (includePhone && patient.phone) parts.push(patient.phone)
  if (patient.age != null) parts.push(`Age ${patient.age}`)
  if (patient.gender) parts.push(patient.gender)
  return parts.join(' · ')
}

export function DoctorDashboard() {
  const [queue, setQueue] = useState<DoctorQueueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [updating, setUpdating] = useState<number | null>(null)
  const [pendingAction, setPendingAction] = useState<PendingQueueAction | null>(null)
  const [labOrderingModal, setLabOrderingModal] = useState<LabOrderingModal>(null)

  async function loadQueue() {
    setError('')
    try {
      const { data } = await doctorApi.queue()
      const sorted = [...data].sort((a, b) => a.slotTime.localeCompare(b.slotTime))
      setQueue(sorted)
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Today's queue could not be loaded. Refresh to try again."))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadQueue() }, [])

  useEffect(() => {
    if (!pendingAction) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && updating === null) {
        setPendingAction(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pendingAction, updating])

  async function confirmStatusUpdate() {
    if (!pendingAction) return
    const { item, action } = pendingAction
    setError('')
    setNotice('')
    setUpdating(item.appointmentId)
    try {
      const response = action === 'complete'
        ? await doctorApi.complete(item.appointmentId)
        : await doctorApi.noShow(item.appointmentId)
      const fallbackMessage = action === 'complete'
        ? 'Visit marked as completed'
        : 'Appointment marked as no-show'
      setNotice(response.data?.message || fallbackMessage)
      setPendingAction(null)
      await loadQueue()
    } catch (requestError: unknown) {
      setPendingAction(null)
      setError(getApiErrorMessage(requestError, 'Appointment status could not be updated.'))
    } finally {
      setUpdating(null)
    }
  }

  const booked = queue.filter((item) => item.status === 'BOOKED').length
  const completed = queue.filter((item) => item.status === 'COMPLETED').length
  const noShow = queue.filter((item) => item.status === 'NO_SHOW').length

  return (
    <div className="page-stack">
      <section className="welcome-row">
        <div>
          <span className="eyebrow">CLINICAL WORKSPACE</span>
          <h2>Today’s consultation queue</h2>
          <p>Review the scheduled visits and update appointment status after care.</p>
        </div>
        <span className="date-chip"><Clock3 size={16} /> {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
      </section>

      <section className="metric-grid">
        <article className="metric-card"><span>Scheduled today</span><strong>{loading ? '—' : queue.length}</strong><small>Appointments in queue</small></article>
        <article className="metric-card"><span>Waiting</span><strong>{loading ? '—' : booked}</strong><small>Booked visits</small></article>
        <article className="metric-card"><span>Completed</span><strong>{loading ? '—' : completed}</strong><small>{noShow > 0 ? `${noShow} no-show recorded` : 'Visits recorded'}</small></article>
      </section>

      <section className="content-panel">
        <div className="section-heading">
          <div><span className="eyebrow">TODAY’S SCHEDULE</span><h2>Appointments</h2></div>
          <span className="section-count">{queue.length} records</span>
        </div>
        {error && <p className="inline-error" role="alert">{error}</p>}
        {notice && <p className="inline-success" role="status">{notice}</p>}
        {loading ? (
          <div className="loading-rows"><span /><span /><span /></div>
        ) : queue.length ? (
          <div className="queue-list">
            {queue.map((item) => (
              <article className="queue-row" key={item.appointmentId}>
                <span className="queue-time">{formatTime(item.slotTime)}</span>
                <div className="queue-patient">
                  <strong>{item.patient.name}</strong>
                  <small>{formatPatientSummary(item.patient)}</small>
                  <small>{item.reason || 'Consultation'}</small>
                </div>
                <Status status={item.status} />
                {item.status === 'BOOKED' ? (
                  <div className="queue-actions">
                    <button
                      type="button"
                      className="icon-action lab-order-action"
                      aria-label={`Order lab tests for ${item.patient.name}`}
                      onClick={() => setLabOrderingModal({ appointmentId: item.appointmentId, patientName: item.patient.name })}
                    ><Beaker size={16} /><span>Order labs</span></button>
                    <button
                      type="button"
                      className="icon-action complete-action"
                      disabled={updating === item.appointmentId}
                      aria-label={`Complete visit for ${item.patient.name}`}
                      onClick={() => setPendingAction({ item, action: 'complete' })}
                    ><Check size={16} /><span>Complete</span></button>
                    <button
                      type="button"
                      className="icon-action no-show-action"
                      disabled={updating === item.appointmentId}
                      aria-label={`Mark ${item.patient.name} no-show`}
                      onClick={() => setPendingAction({ item, action: 'no-show' })}
                    ><X size={16} /><span>No-show</span></button>
                  </div>
                ) : item.status === 'COMPLETED' ? (
                  <div className="queue-actions">
                    <button
                      type="button"
                      className="icon-action lab-order-action"
                      aria-label={`Order lab tests for ${item.patient.name}`}
                      onClick={() => setLabOrderingModal({ appointmentId: item.appointmentId, patientName: item.patient.name })}
                    ><Beaker size={16} /><span>Order labs</span></button>
                    <Link className="icon-action prescription-action" to={`/dashboard/doctor/prescriptions/${item.appointmentId}`}>
                      <FileText size={15} /><span>Write prescription</span>
                    </Link>
                  </div>
                ) : <span className="queue-closed">Closed</span>}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-panel">
            <CalendarIcon />
            <strong>No appointments in today’s queue</strong>
            <p>New bookings for today will appear here.</p>
          </div>
        )}
      </section>

      {pendingAction && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget && updating === null) {
              setPendingAction(null)
            }
          }}
        >
          <div
            className="confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="queue-confirm-title"
            aria-describedby="queue-confirm-body"
          >
            <header className="confirm-dialog-header">
              <span className="eyebrow">CONFIRM VISIT STATUS</span>
              <h3 id="queue-confirm-title">
                {pendingAction.action === 'complete'
                  ? 'Mark visit as completed?'
                  : 'Mark appointment as no-show?'}
              </h3>
            </header>
            <div className="confirm-dialog-body">
              <p id="queue-confirm-body">
                {pendingAction.action === 'complete'
                  ? `Mark ${pendingAction.item.patient.name}'s ${formatTime(pendingAction.item.slotTime)} consultation as COMPLETED? Completed appointments cannot be changed by the patient.`
                  : `Mark ${pendingAction.item.patient.name}'s ${formatTime(pendingAction.item.slotTime)} appointment as NO_SHOW?`}
              </p>
            </div>
            <footer className="confirm-dialog-footer">
              <button
                type="button"
                className="button button-secondary"
                disabled={updating !== null}
                onClick={() => setPendingAction(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`button ${pendingAction.action === 'complete' ? 'button-primary' : 'button-danger'}`}
                disabled={updating !== null}
                onClick={() => void confirmStatusUpdate()}
              >
                {updating !== null
                  ? 'Updating…'
                  : pendingAction.action === 'complete'
                    ? 'Confirm complete'
                    : 'Confirm no-show'}
              </button>
            </footer>
          </div>
        </div>
      )}

      {labOrderingModal && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setLabOrderingModal(null)
            }
          }}
        >
          <div
            className="modal-dialog lab-ordering-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lab-ordering-title"
          >
            <header className="modal-header">
              <h3 id="lab-ordering-title">Order Lab Tests</h3>
              <p className="text-muted">Patient: {labOrderingModal.patientName}</p>
              <button
                type="button"
                className="close-button"
                onClick={() => setLabOrderingModal(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </header>
            <div className="modal-body">
              <DoctorLabOrdering
                appointmentId={labOrderingModal.appointmentId}
                onOrderSuccess={(response) => {
                  setNotice(`Lab tests ordered successfully! ${response.createdBookings.length} booking(s) created.`)
                  setLabOrderingModal(null)
                  void loadQueue()
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function CalendarIcon() {
  return <Clock3 size={24} aria-hidden="true" />
}

export function DoctorPatients() {
  const [patients, setPatients] = useState<DoctorPatient[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    doctorApi.patients()
      .then(({ data }) => setPatients(data))
      .catch((requestError: unknown) => setError(getApiErrorMessage(requestError, 'Patient records could not be loaded.')))
      .finally(() => setLoading(false))
  }, [])

  const showExtended = useMemo(
    () => patients.some((patient) => Boolean(patient.bloodGroup) || patient.totalAppointments != null),
    [patients],
  )

  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">CLINICAL RECORDS</span>
        <h2>My patients</h2>
        <p>Patients with booked or completed appointments in your care.</p>
      </section>
      <section className="content-panel">
        <div className="section-heading">
          <div><span className="eyebrow">PATIENT DIRECTORY</span><h2>Records</h2></div>
          <Users size={20} />
        </div>
        {error && <p className="inline-error" role="alert">{error}</p>}
        {loading ? <div className="loading-rows"><span /><span /><span /></div> : patients.length ? (
          <div className={`patient-table${showExtended ? '' : ' patient-table-compact'}`}>
            {showExtended ? (
              <>
                <div className="table-heading"><span>Patient</span><span>Blood group</span><span>Last visit</span><span>Visits</span></div>
                {patients.map((patient) => {
                  const meta = formatPatientMeta(patient, true)
                  return (
                    <div className="table-row" key={patient.patientId}>
                      <strong>{patient.name}{meta ? <small>{meta}</small> : null}</strong>
                      <span>{patient.bloodGroup || '—'}</span>
                      <span>{patient.lastAppointmentDate || '—'}</span>
                      <span>{patient.totalAppointments ?? '—'}</span>
                    </div>
                  )
                })}
              </>
            ) : (
              <>
                <div className="table-heading"><span>Patient</span><span>Phone</span><span>Last visit</span></div>
                {patients.map((patient) => {
                  const meta = formatPatientMeta(patient, false)
                  return (
                    <div className="table-row" key={patient.patientId}>
                      <strong>{patient.name}{meta ? <small>{meta}</small> : null}</strong>
                      <span className="mono">{patient.phone || '—'}</span>
                      <span>{patient.lastAppointmentDate || '—'}</span>
                    </div>
                  )
                })}
              </>
            )}
          </div>
        ) : !error ? (
          <div className="empty-panel"><Users size={24} /><strong>No patient records yet</strong><p>Patients appear after an appointment is booked.</p></div>
        ) : null}
      </section>
    </div>
  )
}
