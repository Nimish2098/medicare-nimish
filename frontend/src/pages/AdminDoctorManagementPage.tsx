import { useEffect, useState, type FormEvent } from 'react'
import { adminApi, patientApi } from '../services/healthcare'
import { getApiErrorMessage } from '../services/errors'
import {
  DoctorDetailsForm,
} from '../components/DoctorDetailsForm'
import {
  doctorDetailsFormFrom,
  doctorDetailsRequestFrom,
  emptyDoctorDetailsForm,
  validateDoctorDetails,
  type DoctorDetailsFormValues,
} from '../utils/doctorDetails'
import type { Doctor } from '../types'

const initialCreateValues = emptyDoctorDetailsForm()

export function AdminDoctorManagementPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [directoryPage, setDirectoryPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const [createValues, setCreateValues] = useState(initialCreateValues)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editValues, setEditValues] = useState<DoctorDetailsFormValues>(emptyDoctorDetailsForm)
  const [availabilityId, setAvailabilityId] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [savingCreate, setSavingCreate] = useState(false)
  const [savingEdit, setSavingEdit] = useState(false)
  const [savingAvailability, setSavingAvailability] = useState(false)

  useEffect(() => {
    let active = true
    setError('')
    setLoading(true)
    patientApi.searchDoctors({ page: directoryPage, sortBy: 'name', direction: 'asc' })
      .then(({ data }) => {
        if (!active) return
        setDoctors(data.content)
        setTotalPages(data.totalPages)
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError, 'The doctor directory could not be loaded.'))
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [directoryPage, refreshKey])

  async function createDoctor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    const validationError = validateDoctorDetails(createValues)
    if (validationError) {
      setError(validationError)
      return
    }

    setSavingCreate(true)
    try {
      const { data } = await adminApi.createDoctor({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        ...doctorDetailsRequestFrom(createValues),
      })
      setNotice(`Doctor ${data.name} created successfully (ID ${data.id}).`)
      setName('')
      setEmail('')
      setPhone('')
      setPassword('')
      setCreateValues(emptyDoctorDetailsForm())
      setRefreshKey((current) => current + 1)
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'The doctor account could not be created.'))
    } finally {
      setSavingCreate(false)
    }
  }

  async function beginEdit(doctorId: number) {
    setError('')
    setNotice('')
    setSavingEdit(true)
    try {
      const { data } = await patientApi.doctor(doctorId)
      setEditingId(doctorId)
      setEditValues(doctorDetailsFormFrom(data))
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Doctor details could not be loaded for editing.'))
    } finally {
      setSavingEdit(false)
    }
  }

  async function saveDoctor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (editingId === null) return
    setError('')
    setNotice('')
    const validationError = validateDoctorDetails(editValues)
    if (validationError) {
      setError(validationError)
      return
    }

    setSavingEdit(true)
    try {
      const { data } = await adminApi.updateDoctor(editingId, doctorDetailsRequestFrom(editValues))
      setNotice(`${data.name}'s profile was updated.`)
      setEditingId(null)
      setRefreshKey((current) => current + 1)
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Doctor details could not be updated.'))
    } finally {
      setSavingEdit(false)
    }
  }

  async function setDoctorAvailability(doctorId: number, available: boolean): Promise<boolean> {
    setError('')
    setNotice('')
    setSavingAvailability(true)
    try {
      const { data } = await adminApi.setDoctorAvailability(doctorId, available)
      setNotice(data.message)
      setRefreshKey((current) => current + 1)
      return true
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Doctor availability could not be updated.'))
      return false
    } finally {
      setSavingAvailability(false)
    }
  }

  async function restoreDoctor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const doctorId = Number(availabilityId)
    if (!Number.isSafeInteger(doctorId) || doctorId < 1) {
      setError('Enter a valid doctor ID.')
      return
    }
    if (await setDoctorAvailability(doctorId, true)) setAvailabilityId('')
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">CLINIC OPERATIONS</span>
        <h2>Doctor management</h2>
        <p>Create doctor accounts, update professional information, and manage availability.</p>
      </section>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {notice && <p className="inline-success" role="status">{notice}</p>}

      <section className="content-panel account-panel">
        <div className="section-heading"><div><span className="eyebrow">NEW DOCTOR</span><h2>Create doctor account</h2></div></div>
        <form className="doctor-management-form" onSubmit={(event) => void createDoctor(event)}>
          <div className="doctor-identity-fields">
            <label className="form-field"><span>Full name</span><input maxLength={100} required value={name} onChange={(event) => setName(event.target.value)} /></label>
            <label className="form-field"><span>Email</span><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <label className="form-field"><span>Phone</span><input type="tel" pattern="[6-9][0-9]{9}" required value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
            <label className="form-field"><span>Temporary password</span><input type="password" autoComplete="new-password" minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
          </div>
          <DoctorDetailsForm values={createValues} onChange={setCreateValues} />
          <button className="button button-primary" type="submit" disabled={savingCreate}>{savingCreate ? 'Creating…' : 'Create doctor'}</button>
        </form>
      </section>

      <section className="content-panel account-panel">
        <div className="section-heading">
          <div><span className="eyebrow">DOCTOR DIRECTORY</span><h2>Available doctors</h2></div>
          <span className="section-count">{doctors.length} shown</span>
        </div>
        <p className="field-caption">The supplied public search API omits unavailable doctors. To restore one, enter its doctor ID below.</p>
        {loading ? (
          <div className="loading-rows"><span /><span /></div>
        ) : doctors.length ? (
          <div className="admin-doctor-list">
            {doctors.map((doctor) => (
              <article className="admin-doctor-row" key={doctor.id}>
                <div>
                  <strong>{doctor.name}</strong>
                  <span>{doctor.specialization} · {doctor.experience} years · ₹{doctor.fee}</span>
                  <small>ID {doctor.id} · {doctor.qualifications}</small>
                </div>
                <div className="admin-doctor-actions">
                  <button type="button" className="button button-secondary" disabled={savingEdit || savingAvailability} onClick={() => void beginEdit(doctor.id)}>Edit</button>
                  <button type="button" className="button button-secondary" disabled={savingAvailability} onClick={() => void setDoctorAvailability(doctor.id, false)}>Deactivate</button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-panel"><strong>No available doctors returned</strong><p>Create a doctor above or restore an existing doctor by ID.</p></div>
        )}
        {totalPages > 1 && (
          <div className="pagination-controls">
            <button type="button" className="button button-secondary" disabled={directoryPage === 0 || loading} onClick={() => setDirectoryPage((current) => current - 1)}>Previous</button>
            <span>Page {directoryPage + 1} of {totalPages}</span>
            <button type="button" className="button button-secondary" disabled={directoryPage + 1 >= totalPages || loading} onClick={() => setDirectoryPage((current) => current + 1)}>Next</button>
          </div>
        )}
        <form className="availability-restore-form" onSubmit={(event) => void restoreDoctor(event)}>
          <label className="form-field"><span>Restore availability by doctor ID</span><input type="number" min="1" required value={availabilityId} onChange={(event) => setAvailabilityId(event.target.value)} /></label>
          <button className="button button-secondary" type="submit" disabled={savingAvailability}>{savingAvailability ? 'Updating…' : 'Set available'}</button>
        </form>
      </section>

      {editingId !== null && (
        <section className="content-panel account-panel">
          <div className="section-heading">
            <div><span className="eyebrow">EDIT DOCTOR</span><h2>Doctor ID {editingId}</h2></div>
            <button type="button" className="button button-secondary" onClick={() => setEditingId(null)}>Cancel</button>
          </div>
          <form className="doctor-profile-form" onSubmit={(event) => void saveDoctor(event)}>
            <DoctorDetailsForm values={editValues} onChange={setEditValues} />
            <button className="button button-primary" type="submit" disabled={savingEdit}>{savingEdit ? 'Saving…' : 'Save doctor details'}</button>
          </form>
        </section>
      )}
    </div>
  )
}
