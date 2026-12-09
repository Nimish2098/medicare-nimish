import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowRight, CalendarDays, Search, Stethoscope } from 'lucide-react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { patientApi } from '../services/healthcare'
import { useAuth } from '../context/useAuth'
import { DoctorDatePicker } from '../components/DoctorDatePicker'
import { availableFutureSlots, nextAvailableDate } from '../utils/appointmentScheduling'
import { PatientPrescriptionsSection } from './PrescriptionsPage'
import type { Appointment, AppointmentSlot, Doctor, PatientProfile } from '../types'

function formatTime(time: string) {
  const [hours, minutes] = time.split(':')
  const hour = Number(hours)
  return `${hour % 12 || 12}:${minutes} ${hour >= 12 ? 'PM' : 'AM'}`
}

function Status({ status }: { status: Appointment['status'] }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}>{status.replace('_', ' ')}</span>
}

export function PatientDashboard() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<PatientProfile | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([patientApi.profile(), patientApi.appointments('upcoming')])
      .then(([profileResponse, appointmentResponse]) => {
        if (!active) return
        setProfile(profileResponse.data)
        setAppointments(appointmentResponse.data)
      })
      .catch(() => {
        if (active) setError('We could not load your clinical overview. Refresh to try again.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <div className="page-stack">
      <section className="welcome-row">
        <div>
          <span className="eyebrow">YOUR CARE AT A GLANCE</span>
          <h2>Welcome back, {profile?.name || user?.name || 'Patient'}</h2>
          <p>Manage your clinic visits or find a specialist for your next consultation.</p>
        </div>
        <Link className="button button-primary" to="/dashboard/patient/doctors">
          <Search size={17} /> Find a doctor
        </Link>
      </section>

      <section className="metric-grid" aria-label="Patient overview">
        <article className="metric-card">
          <span>Upcoming appointments</span>
          <strong>{loading ? '—' : appointments.length}</strong>
          <small>Active bookings</small>
        </article>
        <article className="metric-card">
          <span>Patient record</span>
          <strong>{loading ? '—' : profile ? 'READY' : '—'}</strong>
          <small>{profile ? 'Profile connected' : 'Loading profile'}</small>
        </article>
        <article className="metric-card metric-card-dark">
          <span>Next step</span>
          <strong>Care, connected.</strong>
          <small>Appointments update from your account</small>
        </article>
      </section>

      <section className="content-panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">MY SCHEDULE</span>
            <h2>Upcoming appointments</h2>
          </div>
          <Link className="text-link" to="/dashboard/patient/appointments">Manage appointments <ArrowRight size={15} /></Link>
        </div>
        {error && <p className="inline-error" role="alert">{error}</p>}
        {loading ? (
          <div className="loading-rows" aria-label="Loading appointments">
            <span /><span /><span />
          </div>
        ) : appointments.length ? (
          <div className="appointment-list">
            {appointments.map((appointment) => (
              <article className="appointment-row" key={appointment.id}>
                <div className="appointment-date">
                  <strong>{new Date(`${appointment.appointmentDate}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit' })}</strong>
                  <span>{new Date(`${appointment.appointmentDate}T00:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</span>
                </div>
                <div className="appointment-info">
                  <strong>{appointment.doctorName}</strong>
                  <span>{appointment.specialization} · {formatTime(appointment.slotTime)}</span>
                </div>
                <Status status={appointment.status} />
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-panel">
            <CalendarDays size={24} />
            <strong>No upcoming appointments</strong>
            <p>Search for a doctor and reserve an available slot to see it here.</p>
            <Link to="/dashboard/patient/doctors">Browse specialists <ArrowRight size={15} /></Link>
          </div>
        )}
      </section>

      <PatientPrescriptionsSection />

      <section className="secondary-callout">
        <div className="callout-icon"><Stethoscope size={20} /></div>
        <div>
          <span className="eyebrow">YOUR CLINICAL PROFILE</span>
          <h3>{profile?.bloodGroup || 'Profile details'}</h3>
          <p>{profile?.allergies ? `Allergies: ${profile.allergies}` : 'Keep your health details up to date for your care team.'}</p>
        </div>
        <Link to="/dashboard/patient/profile" className="text-link">View profile <ArrowRight size={15} /></Link>
      </section>
    </div>
  )
}

export function PatientDoctorSearch() {
  const [filters, setFilters] = useState({
    query: '',
    specialization: '',
    minExperience: '',
    minRating: '',
    minFee: '',
    maxFee: '',
    sortBy: 'rating',
    direction: 'desc',
  })
  const [appliedFilters, setAppliedFilters] = useState(filters)
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)
  const [doctorTimings, setDoctorTimings] = useState<Record<string, string[]>>({})
  const [doctorDetailsLoading, setDoctorDetailsLoading] = useState(false)
  const [slots, setSlots] = useState<AppointmentSlot[]>([])
  const [date, setDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [reason, setReason] = useState('')
  const [lastBookedAppointment, setLastBookedAppointment] = useState<Appointment | null>(null)
  const [loading, setLoading] = useState(true)
  const [slotLoading, setSlotLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const availableSlots = useMemo(
    () => availableFutureSlots(slots, date),
    [slots, date],
  )
  const selectedDoctorId = selectedDoctor?.id

  useEffect(() => {
    let active = true
    setError('')
    setLoading(true)
    patientApi.searchDoctors({
      query: appliedFilters.query.trim() || undefined,
      specialization: appliedFilters.specialization || undefined,
      minExperience: appliedFilters.minExperience ? Number(appliedFilters.minExperience) : undefined,
      minRating: appliedFilters.minRating ? Number(appliedFilters.minRating) : undefined,
      minFee: appliedFilters.minFee ? Number(appliedFilters.minFee) : undefined,
      maxFee: appliedFilters.maxFee ? Number(appliedFilters.maxFee) : undefined,
      sortBy: appliedFilters.sortBy,
      direction: appliedFilters.direction,
      page,
      size: 10,
    })
      .then(({ data }) => {
        if (!active) return
        setDoctors(data.content)
        setTotalPages(data.totalPages)
        setTotalElements(data.totalElements)
        setSelectedDoctor((current) =>
          current && data.content.some((doctor) => doctor.id === current.id)
            ? current
            : data.content[0] ?? null,
        )
      })
      .catch(() => {
        if (!active) return
        setError('Doctor search is unavailable. Please try again.')
        setDoctors([])
        setTotalPages(0)
        setTotalElements(0)
        setSelectedDoctor(null)
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [appliedFilters, page])

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(0)
    setAppliedFilters({ ...filters })
  }

  useEffect(() => {
    if (selectedDoctorId === undefined) {
      setDoctorTimings({})
      setDate('')
      return
    }
    let active = true
    setDoctorDetailsLoading(true)
    setDoctorTimings({})
    patientApi.doctor(selectedDoctorId)
      .then(({ data }) => {
        if (!active) return
        const timings = data.timings ?? {}
        setDoctorTimings(timings)
        setDate(nextAvailableDate(timings, 1))
      })
      .catch(() => {
        if (active) {
          setDate('')
          setError('Doctor consultation hours could not be loaded.')
        }
      })
      .finally(() => { if (active) setDoctorDetailsLoading(false) })
    return () => { active = false }
  }, [selectedDoctorId])

  useEffect(() => {
    if (!selectedDoctor || !date) {
      setSlots([])
      return
    }
    let active = true
    setSlotLoading(true)
    setSelectedTime('')
    patientApi.slots(selectedDoctor.id, date)
      .then(({ data }) => { if (active) setSlots(data.slots) })
      .catch(() => {
        if (active) {
          setSlots([])
          setError('Available times could not be loaded. Choose another date or retry.')
        }
      })
      .finally(() => { if (active) setSlotLoading(false) })
    return () => { active = false }
  }, [selectedDoctor, date])

  async function bookAppointment() {
    if (!selectedDoctor || !date || !selectedTime || !reason.trim()) return
    setError('')
    setNotice('')
    setLastBookedAppointment(null)
    try {
      const { data } = await patientApi.book({
        doctorId: selectedDoctor.id,
        appointmentDate: date,
        slotTime: selectedTime,
        reason: reason.trim(),
      })
      setLastBookedAppointment(data)
      setNotice(`Appointment booked with ${selectedDoctor.name} for ${date} at ${formatTime(selectedTime)}.`)
      setSelectedTime('')
      setReason('')
      setAppliedFilters({ ...appliedFilters })
      const refreshedSlots = await patientApi.slots(selectedDoctor.id, date)
      setSlots(refreshedSlots.data.slots)
    } catch (requestError) {
      if (axios.isAxiosError(requestError) && requestError.response?.status === 409) {
        setError('That time was just booked. Select another available slot.')
        setSelectedTime('')
        const refreshedSlots = await patientApi.slots(selectedDoctor.id, date).catch(() => null)
        if (refreshedSlots) setSlots(refreshedSlots.data.slots)
      } else {
        setError('The appointment could not be booked. Please check the details and retry.')
      }
    }
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">CLINICAL DIRECTORY</span>
        <h2>Find the right specialist.</h2>
        <p>Search real doctor profiles and reserve an available consultation slot.</p>
      </section>

      <form className="search-toolbar doctor-filter-form" onSubmit={search}>
        <label className="form-field">
          <span>Name, specialization or symptom</span>
          <span className="input-wrap"><Search size={17} /><input value={filters.query} onChange={(event) => setFilters({ ...filters, query: event.target.value })} placeholder="e.g. fever, Dr. Sharma" /></span>
        </label>
        <label className="form-field">
          <span>Specialization</span>
          <input value={filters.specialization} onChange={(event) => setFilters({ ...filters, specialization: event.target.value })} placeholder="Any specialization" />
        </label>
        <label className="form-field"><span>Minimum experience (years)</span><input type="number" min="0" step="1" value={filters.minExperience} onChange={(event) => setFilters({ ...filters, minExperience: event.target.value })} /></label>
        <label className="form-field"><span>Minimum rating</span><input type="number" min="0" max="5" step="0.1" value={filters.minRating} onChange={(event) => setFilters({ ...filters, minRating: event.target.value })} /></label>
        <label className="form-field"><span>Minimum fee (₹)</span><input type="number" min="0" step="0.01" value={filters.minFee} onChange={(event) => setFilters({ ...filters, minFee: event.target.value })} /></label>
        <label className="form-field"><span>Maximum fee (₹)</span><input type="number" min="0" step="0.01" value={filters.maxFee} onChange={(event) => setFilters({ ...filters, maxFee: event.target.value })} /></label>
        <label className="form-field">
          <span>Sort by</span>
          <select value={`${filters.sortBy}:${filters.direction}`} onChange={(event) => {
            const [sortBy, direction] = event.target.value.split(':')
            setFilters({ ...filters, sortBy, direction })
          }}>
            <option value="rating:desc">Top rated</option>
            <option value="fee:asc">Fee: low to high</option>
            <option value="fee:desc">Fee: high to low</option>
            <option value="experience:desc">Most experienced</option>
          </select>
        </label>
        <button className="button button-primary search-button" type="submit" disabled={loading}>
          <Search size={16} /> Search
        </button>
      </form>

      {error && <p className="inline-error" role="alert">{error}</p>}
      {notice && <p className="inline-success" role="status">{notice}</p>}

      <div className="doctor-search-layout">
        <section className="content-panel doctor-results">
          <div className="section-heading">
            <div><span className="eyebrow">MATCHING SPECIALISTS</span><h2>{loading ? 'Searching…' : `${totalElements} doctors`}</h2></div>
          </div>
          {loading ? (
            <div className="loading-rows"><span /><span /><span /></div>
          ) : doctors.length ? (
            <div className="doctor-list">
              {doctors.map((doctor) => (
                <div className="doctor-result-row" key={doctor.id}>
                  <button
                    type="button"
                    className={`doctor-result${selectedDoctor?.id === doctor.id ? ' selected' : ''}`}
                    onClick={() => setSelectedDoctor(doctor)}
                  >
                    <span className="doctor-avatar">{doctor.name.trim().charAt(0)}</span>
                    <span className="doctor-result-copy">
                      <strong>{doctor.name}</strong>
                      <small>{doctor.specialization} · {doctor.experience} years</small>
                      <small>{doctor.qualifications} · Rating {doctor.rating.toFixed(1)}</small>
                    </span>
                    <span className="doctor-fee">₹{doctor.fee}</span>
                  </button>
                  <Link className="doctor-profile-link" to={`/dashboard/patient/doctors/${doctor.id}`}>Profile</Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-panel">
              <Stethoscope size={24} />
              <strong>No doctors found</strong>
              <p>Try a different name or specialization.</p>
            </div>
          )}
          {!loading && totalPages > 1 && (
            <div className="pagination-controls">
              <button type="button" className="button button-secondary" disabled={page === 0} onClick={() => setPage((current) => current - 1)}>Previous</button>
              <span>Page {page + 1} of {totalPages}</span>
              <button type="button" className="button button-secondary" disabled={page + 1 >= totalPages} onClick={() => setPage((current) => current + 1)}>Next</button>
            </div>
          )}
        </section>

        <aside className="booking-panel">
          <span className="eyebrow">BOOK A VISIT</span>
          {lastBookedAppointment && (
            <section className="booking-confirmation" role="status">
              <strong>Booking confirmed</strong>
              <span>Appointment ID: #{lastBookedAppointment.id}</span>
              <Link to="/dashboard/patient/appointments">View my appointments <ArrowRight size={14} /></Link>
            </section>
          )}
          {selectedDoctor ? (
            <>
              <div className="booking-doctor">
                <span className="doctor-avatar">{selectedDoctor.name.trim().charAt(0)}</span>
                <div><h3>{selectedDoctor.name}</h3><p>{selectedDoctor.specialization}</p></div>
              </div>
              <div className="booking-fee"><span>Consultation fee</span><strong>₹{selectedDoctor.fee}</strong></div>
              {doctorDetailsLoading ? (
                <div className="slot-loading">Loading doctor schedule…</div>
              ) : date || Object.values(doctorTimings).some((times) => times.length > 0) ? (
                <DoctorDatePicker value={date} timings={doctorTimings} onChange={(nextDate) => {
                  setDate(nextDate)
                  setSelectedTime('')
                }} />
              ) : (
                <p className="field-caption">No consultation days are currently available.</p>
              )}
              <span className="field-caption">Available 30-minute slots</span>
              {slotLoading || doctorDetailsLoading ? (
                <div className="slot-loading">Loading availability…</div>
              ) : availableSlots.length ? (
                <div className="slot-grid">
                  {availableSlots.map((slot) => (
                    <button
                      type="button"
                      key={slot.startTime}
                      className={selectedTime === slot.startTime ? 'selected' : ''}
                      onClick={() => setSelectedTime(slot.startTime)}
                    >
                      {formatTime(slot.startTime)}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="field-caption">No available times for this date. Choose another date.</p>
              )}
              <label className="form-field">
                <span>Reason for visit</span>
                <textarea required maxLength={1000} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Briefly describe your concern" />
              </label>
              <button className="button button-primary book-button" type="button" disabled={!selectedTime || !reason.trim() || slotLoading || doctorDetailsLoading} onClick={() => void bookAppointment()}>
                Confirm appointment <ArrowRight size={16} />
              </button>
            </>
          ) : (
            <p className="field-caption">Select a doctor to view available appointment times.</p>
          )}
        </aside>
      </div>
    </div>
  )
}
