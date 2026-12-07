import { useEffect, useMemo, useState, type FormEvent } from 'react'
import axios from 'axios'
import { CalendarDays } from 'lucide-react'
import { DoctorDatePicker } from '../components/DoctorDatePicker'
import { getApiErrorMessage } from '../services/errors'
import { patientApi } from '../services/healthcare'
import {
  availableFutureSlots,
  nextAvailableDate,
} from '../utils/appointmentScheduling'
import type { Appointment, AppointmentSlot } from '../types'

function formatTime(time: string) {
  const [hours, minutes] = time.split(':')
  const hour = Number(hours)
  return `${hour % 12 || 12}:${minutes} ${hour >= 12 ? 'PM' : 'AM'}`
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function PatientAppointmentsPage() {
  const [filter, setFilter] = useState<'upcoming' | 'past'>('upcoming')
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const [rescheduling, setRescheduling] = useState<Appointment | null>(null)
  const [doctorTimings, setDoctorTimings] = useState<Record<string, string[]>>({})
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [rescheduleSlots, setRescheduleSlots] = useState<AppointmentSlot[]>([])
  const [selectedTime, setSelectedTime] = useState('')
  const [slotsLoading, setSlotsLoading] = useState(false)

  const availableSlots = useMemo(
    () => availableFutureSlots(rescheduleSlots, rescheduleDate),
    [rescheduleSlots, rescheduleDate],
  )

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    patientApi.appointments(filter)
      .then(({ data }) => { if (active) setAppointments(data) })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError, 'Your appointments could not be loaded.'))
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [filter, refreshKey])

  useEffect(() => {
    if (!rescheduling || !rescheduleDate) {
      setRescheduleSlots([])
      return
    }
    let active = true
    setSlotsLoading(true)
    setSelectedTime('')
    patientApi.slots(rescheduling.doctorId, rescheduleDate)
      .then(({ data }) => { if (active) setRescheduleSlots(data.slots) })
      .catch((requestError: unknown) => {
        if (active) {
          setRescheduleSlots([])
          setError(getApiErrorMessage(requestError, 'Available appointment times could not be loaded.'))
        }
      })
      .finally(() => { if (active) setSlotsLoading(false) })
    return () => { active = false }
  }, [rescheduling, rescheduleDate])

  async function cancelAppointment(appointment: Appointment) {
    if (!window.confirm(`Cancel your appointment with ${appointment.doctorName} on ${formatDate(appointment.appointmentDate)}?`)) return
    setError('')
    setNotice('')
    setUpdatingId(appointment.id)
    try {
      const { data } = await patientApi.cancel(appointment.id)
      setNotice(data.message)
      setRefreshKey((current) => current + 1)
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'The appointment could not be cancelled.'))
    } finally {
      setUpdatingId(null)
    }
  }

  async function beginReschedule(appointment: Appointment) {
    setError('')
    setNotice('')
    setUpdatingId(appointment.id)
    try {
      const { data } = await patientApi.doctor(appointment.doctorId)
      const timings = data.timings ?? {}
      setDoctorTimings(timings)
      setRescheduleDate(nextAvailableDate(timings, 1))
      setSelectedTime('')
      setRescheduling(appointment)
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Doctor availability could not be loaded for rescheduling.'))
    } finally {
      setUpdatingId(null)
    }
  }

  async function saveReschedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!rescheduling || !rescheduleDate || !selectedTime) return
    setError('')
    setNotice('')
    setUpdatingId(rescheduling.id)
    try {
      const { data } = await patientApi.reschedule(rescheduling.id, {
        appointmentDate: rescheduleDate,
        slotTime: selectedTime,
      })
      setNotice(`Appointment #${data.id} rescheduled to ${formatDate(data.appointmentDate)} at ${formatTime(data.slotTime)}.`)
      setRescheduling(null)
      setRefreshKey((current) => current + 1)
    } catch (requestError: unknown) {
      if (axios.isAxiosError(requestError) && requestError.response?.status === 409) {
        setError('That time was just booked. Select another available slot.')
        setSelectedTime('')
        const refreshed = await patientApi.slots(rescheduling.doctorId, rescheduleDate).catch(() => null)
        if (refreshed) setRescheduleSlots(refreshed.data.slots)
      } else {
        setError(getApiErrorMessage(requestError, 'The appointment could not be rescheduled.'))
      }
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">MY CARE</span>
        <h2>Appointments</h2>
        <p>Review your bookings, cancel an upcoming visit, or choose another time.</p>
      </section>

      <div className="appointment-tabs" role="tablist" aria-label="Appointment history">
        <button type="button" role="tab" aria-selected={filter === 'upcoming'} className={filter === 'upcoming' ? 'active' : ''} onClick={() => setFilter('upcoming')}>Upcoming</button>
        <button type="button" role="tab" aria-selected={filter === 'past'} className={filter === 'past' ? 'active' : ''} onClick={() => setFilter('past')}>Past</button>
      </div>

      {error && <p className="inline-error" role="alert">{error}</p>}
      {notice && <p className="inline-success" role="status">{notice}</p>}

      <section className="content-panel">
        {loading ? (
          <div className="loading-rows"><span /><span /><span /></div>
        ) : appointments.length ? (
          <div className="my-appointment-list">
            {appointments.map((appointment) => (
              <article className="my-appointment-card" key={appointment.id}>
                <div className="appointment-date">
                  <strong>{new Date(`${appointment.appointmentDate}T12:00:00`).toLocaleDateString('en-IN', { day: '2-digit' })}</strong>
                  <span>{new Date(`${appointment.appointmentDate}T12:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</span>
                </div>
                <div className="my-appointment-info">
                  <strong>{appointment.doctorName}</strong>
                  <span>{appointment.specialization || 'Consultation'} · {formatTime(appointment.slotTime)}–{formatTime(appointment.endTime)}</span>
                  <small>{appointment.reason}</small>
                  <small>Appointment #{appointment.id} · {formatDate(appointment.appointmentDate)}</small>
                </div>
                <span className={`status-badge status-${appointment.status.toLowerCase()}`}>{appointment.status.replace('_', ' ')}</span>
                {appointment.status === 'BOOKED' && (
                  <div className="appointment-actions">
                    <button type="button" className="button button-secondary" disabled={updatingId === appointment.id} onClick={() => void beginReschedule(appointment)}>Reschedule</button>
                    <button type="button" className="button button-secondary cancel-appointment-button" disabled={updatingId === appointment.id} onClick={() => void cancelAppointment(appointment)}>Cancel</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-panel">
            <CalendarDays size={24} />
            <strong>No {filter} appointments</strong>
            <p>{filter === 'upcoming' ? 'Book a consultation to see it here.' : 'Your past appointments will appear here.'}</p>
          </div>
        )}
      </section>

      {rescheduling && (
        <section className="content-panel account-panel">
          <div className="section-heading">
            <div><span className="eyebrow">RESCHEDULE VISIT</span><h2>{rescheduling.doctorName}</h2></div>
            <button type="button" className="button button-secondary" onClick={() => setRescheduling(null)}>Close</button>
          </div>
          <form className="reschedule-form" onSubmit={(event) => void saveReschedule(event)}>
            <DoctorDatePicker
              value={rescheduleDate}
              timings={doctorTimings}
              onChange={(date) => {
                setRescheduleDate(date)
                setSelectedTime('')
              }}
            />
            <div>
              <span className="field-caption">Available times</span>
              {slotsLoading ? (
                <div className="slot-loading">Loading availability…</div>
              ) : availableSlots.length ? (
                <div className="slot-grid">
                  {availableSlots.map((slot) => (
                    <button type="button" key={slot.startTime} className={selectedTime === slot.startTime ? 'selected' : ''} onClick={() => setSelectedTime(slot.startTime)}>{formatTime(slot.startTime)}</button>
                  ))}
                </div>
              ) : (
                <p className="field-caption">No future times are available for this date.</p>
              )}
            </div>
            <button className="button button-primary" type="submit" disabled={!selectedTime || slotsLoading || updatingId === rescheduling.id}>{updatingId === rescheduling.id ? 'Saving…' : 'Confirm new time'}</button>
          </form>
        </section>
      )}
    </div>
  )
}
