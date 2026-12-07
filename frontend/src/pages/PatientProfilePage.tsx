import { useEffect, useState, type FormEvent } from 'react'
import { accountApi, patientApi } from '../services/healthcare'
import { useAuth } from '../context/useAuth'
import { getApiErrorMessage } from '../services/errors'
import type { PatientProfile } from '../types'

type HealthForm = Pick<
  PatientProfile,
  'age' | 'gender' | 'bloodGroup' | 'address' | 'allergies' | 'emergencyContact'
>

const emptyHealthForm: HealthForm = {
  age: 0,
  gender: '',
  bloodGroup: '',
  address: '',
  allergies: '',
  emergencyContact: '',
}

export function PatientProfilePage() {
  const { user, updateAccount } = useAuth()
  const [profile, setProfile] = useState<PatientProfile | null>(null)
  const [health, setHealth] = useState<HealthForm>(emptyHealthForm)
  const [name, setName] = useState(user?.name ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [healthError, setHealthError] = useState('')
  const [healthNotice, setHealthNotice] = useState('')
  const [accountError, setAccountError] = useState('')
  const [accountNotice, setAccountNotice] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordNotice, setPasswordNotice] = useState('')
  const [savingHealth, setSavingHealth] = useState(false)
  const [savingAccount, setSavingAccount] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  useEffect(() => {
    let active = true
    patientApi.profile()
      .then(({ data }) => {
        if (!active) return
        setProfile(data)
        setHealth({
          age: data.age,
          gender: data.gender ?? '',
          bloodGroup: data.bloodGroup ?? '',
          address: data.address ?? '',
          allergies: data.allergies ?? '',
          emergencyContact: data.emergencyContact ?? '',
        })
      })
      .catch((error: unknown) => {
        if (active) setLoadError(getApiErrorMessage(error, 'Your patient profile could not be loaded.'))
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  function updateHealth<K extends keyof HealthForm>(field: K, value: HealthForm[K]) {
    setHealth((current) => ({ ...current, [field]: value }))
  }

  async function saveHealth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setHealthError('')
    setHealthNotice('')
    setSavingHealth(true)
    try {
      const { data } = await patientApi.updateProfile({
        ...health,
        address: health.address.trim(),
        allergies: health.allergies.trim(),
        emergencyContact: health.emergencyContact.trim(),
      })
      setProfile((current) => current ? { ...current, ...data } : current)
      setHealthNotice('Health information updated.')
    } catch (error: unknown) {
      setHealthError(getApiErrorMessage(error, 'Health information could not be updated.'))
    } finally {
      setSavingHealth(false)
    }
  }

  async function saveAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAccountError('')
    setAccountNotice('')
    setSavingAccount(true)
    try {
      await updateAccount({ name: name.trim(), phone: phone.trim() })
      setAccountNotice('Personal information updated.')
    } catch (error: unknown) {
      setAccountError(getApiErrorMessage(error, 'Personal information could not be updated.'))
    } finally {
      setSavingAccount(false)
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordError('')
    setPasswordNotice('')
    setSavingPassword(true)
    try {
      await accountApi.changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setPasswordNotice('Password changed successfully.')
    } catch (error: unknown) {
      setPasswordError(getApiErrorMessage(error, 'Password could not be changed.'))
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="page-stack">
      <section className="page-intro">
        <span className="eyebrow">YOUR HEALTH RECORD</span>
        <h2>Patient profile</h2>
        <p>Keep your health and contact information accurate for your care team.</p>
      </section>

      {loadError && <p className="inline-error" role="alert">{loadError}</p>}

      <section className="content-panel account-panel">
        <div className="section-heading">
          <div><span className="eyebrow">HEALTH DETAILS</span><h2>Medical information</h2></div>
        </div>
        {loading ? (
          <div className="loading-rows" aria-label="Loading patient profile"><span /><span /></div>
        ) : profile ? (
          <form className="account-form patient-profile-form" onSubmit={(event) => void saveHealth(event)}>
            {healthError && <p className="inline-error form-wide" role="alert">{healthError}</p>}
            {healthNotice && <p className="inline-success form-wide" role="status">{healthNotice}</p>}
            <label className="form-field">
              <span>Age</span>
              <input type="number" min="0" max="130" required value={health.age} onChange={(event) => updateHealth('age', Number(event.target.value))} />
            </label>
            <label className="form-field">
              <span>Gender</span>
              <select required value={health.gender} onChange={(event) => updateHealth('gender', event.target.value)}>
                <option value="">Select gender</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </label>
            <label className="form-field">
              <span>Blood group</span>
              <select required value={health.bloodGroup} onChange={(event) => updateHealth('bloodGroup', event.target.value)}>
                <option value="">Select blood group</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => (
                  <option value={group} key={group}>{group}</option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>Emergency contact</span>
              <input type="tel" pattern="[0-9+()\\-\\s]{7,20}" required value={health.emergencyContact} onChange={(event) => updateHealth('emergencyContact', event.target.value)} />
            </label>
            <label className="form-field form-wide">
              <span>Address</span>
              <textarea maxLength={500} required rows={3} value={health.address} onChange={(event) => updateHealth('address', event.target.value)} />
            </label>
            <label className="form-field form-wide">
              <span>Allergies <small>Enter “None” if you have no known allergies.</small></span>
              <textarea maxLength={1000} required rows={3} value={health.allergies} onChange={(event) => updateHealth('allergies', event.target.value)} />
            </label>
            <button className="button button-primary" type="submit" disabled={savingHealth}>{savingHealth ? 'Saving…' : 'Save health details'}</button>
          </form>
        ) : (
          <p className="field-caption">Your patient profile is not available. Refresh to try again.</p>
        )}
      </section>

      <section className="content-panel account-panel">
        <div className="section-heading">
          <div><span className="eyebrow">PERSONAL INFORMATION</span><h2>Contact details</h2></div>
        </div>
        <form className="account-form" onSubmit={(event) => void saveAccount(event)}>
          {accountError && <p className="inline-error form-wide" role="alert">{accountError}</p>}
          {accountNotice && <p className="inline-success form-wide" role="status">{accountNotice}</p>}
          <label className="form-field"><span>Full name</span><input maxLength={100} required value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label className="form-field"><span>Email address</span><input type="email" value={user?.email ?? ''} readOnly /></label>
          <label className="form-field"><span>Phone number</span><input type="tel" pattern="[6-9][0-9]{9}" required value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
          <button className="button button-primary" type="submit" disabled={savingAccount}>{savingAccount ? 'Saving…' : 'Save personal information'}</button>
        </form>
      </section>

      <section className="content-panel account-panel">
        <div className="section-heading">
          <div><span className="eyebrow">SECURITY</span><h2>Change password</h2></div>
        </div>
        <form className="account-form" onSubmit={(event) => void savePassword(event)}>
          {passwordError && <p className="inline-error form-wide" role="alert">{passwordError}</p>}
          {passwordNotice && <p className="inline-success form-wide" role="status">{passwordNotice}</p>}
          <label className="form-field"><span>Current password</span><input autoComplete="current-password" required type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
          <label className="form-field"><span>New password <small>At least 6 characters</small></span><input autoComplete="new-password" minLength={6} required type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
          <button className="button button-secondary" type="submit" disabled={savingPassword}>{savingPassword ? 'Updating…' : 'Change password'}</button>
        </form>
      </section>
    </div>
  )
}
