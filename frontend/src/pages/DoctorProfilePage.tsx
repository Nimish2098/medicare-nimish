import { useEffect, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { doctorApi, patientApi } from '../services/healthcare'
import { getApiErrorMessage } from '../services/errors'
import { DoctorDetailsForm } from '../components/DoctorDetailsForm'
import {
  doctorDetailsFormFrom,
  doctorDetailsRequestFrom,
  emptyDoctorDetailsForm,
  validateDoctorDetails,
  weekdays,
  type DoctorDetailsFormValues,
} from '../utils/doctorDetails'
import type { Doctor, DoctorSelfProfile } from '../types'

export function DoctorProfileEditorPage() {
  const [profile, setProfile] = useState<DoctorSelfProfile | null>(null)
  const [values, setValues] = useState<DoctorDetailsFormValues>(emptyDoctorDetailsForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    doctorApi.profile()
      .then(({ data }) => {
        if (!active) return
        setProfile(data)
        setValues(doctorDetailsFormFrom(data))
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError, 'Your professional profile could not be loaded.'))
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    const validationError = validateDoctorDetails(values)
    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)
    try {
      const { data } = await doctorApi.updateProfile(doctorDetailsRequestFrom(values))
      setProfile((current) => current ? { ...current, ...data } : current)
      setNotice('Professional profile updated.')
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, 'Your professional profile could not be updated.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">DOCTOR WORKSPACE</span>
        <h2>Professional profile</h2>
        <p>Update your professional information and weekly consultation hours.</p>
      </section>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {notice && <p className="inline-success" role="status">{notice}</p>}
      <section className="content-panel account-panel">
        <div className="section-heading">
          <div><span className="eyebrow">PROFILE DETAILS</span><h2>{profile?.name || 'Your details'}</h2></div>
          {profile && <span className={`status-badge ${profile.isAvailable ? 'status-completed' : 'status-cancelled'}`}>{profile.isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}</span>}
        </div>
        {loading ? (
          <div className="loading-rows"><span /><span /></div>
        ) : profile ? (
          <form className="doctor-profile-form" onSubmit={(event) => void saveProfile(event)}>
            <DoctorDetailsForm values={values} onChange={setValues} />
            <button className="button button-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save professional profile'}</button>
          </form>
        ) : (
          <p className="field-caption">Your doctor profile could not be displayed.</p>
        )}
      </section>
    </div>
  )
}

export function PublicDoctorProfilePage() {
  const { doctorId } = useParams()
  const id = Number(doctorId)
  const [profile, setProfile] = useState<Doctor | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    if (!Number.isSafeInteger(id) || id < 1) {
      setError('That doctor profile could not be found.')
      setLoading(false)
      return () => { active = false }
    }
    patientApi.doctor(id)
      .then(({ data }) => { if (active) setProfile(data) })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError, 'Doctor details could not be loaded.'))
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  return (
    <div className="page-stack">
      <Link to="/dashboard/patient/doctors" className="doctor-back-link">← Back to doctor search</Link>
      {error && <p className="inline-error" role="alert">{error}</p>}
      {loading ? (
        <div className="content-panel loading-rows"><span /><span /><span /></div>
      ) : profile ? (
        <>
          <section className="content-panel public-doctor-heading">
            <span className="doctor-avatar">{profile.name.trim().charAt(0)}</span>
            <div>
              <span className="eyebrow">DOCTOR PROFILE</span>
              <h2>{profile.name}</h2>
              <p>{profile.specialization} · {profile.experience} years of experience</p>
            </div>
            <strong className="doctor-fee">₹{profile.fee}</strong>
          </section>
          <section className="content-panel account-panel">
            <div className="section-heading"><div><span className="eyebrow">ABOUT</span><h2>Qualifications &amp; experience</h2></div></div>
            <p className="public-doctor-qualifications">{profile.qualifications}</p>
            <p className="public-doctor-bio">{profile.bio || 'No biography has been provided.'}</p>
          </section>
          <section className="content-panel account-panel">
            <div className="section-heading"><div><span className="eyebrow">CONSULTATION HOURS</span><h2>Weekly timings</h2></div></div>
            <div className="doctor-weekly-timings">
              {weekdays.map((day) => {
                const times = profile.timings?.[day] ?? []
                return <div key={day}><strong>{day.charAt(0) + day.slice(1).toLowerCase()}</strong><span>{times.length ? times.join(' · ') : 'Not available'}</span></div>
              })}
            </div>
          </section>
        </>
      ) : null}
    </div>
  )
}
